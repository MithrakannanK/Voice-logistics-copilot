import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:speech_to_text/speech_to_text.dart' as stt;
import 'package:flutter_tts/flutter_tts.dart';
import '../core/api_service.dart';
import 'safety_lock_screen.dart';

class VoiceAssistantScreen extends StatefulWidget {
  const VoiceAssistantScreen({super.key});

  @override
  State<VoiceAssistantScreen> createState() => _VoiceAssistantScreenState();
}

class _VoiceAssistantScreenState extends State<VoiceAssistantScreen> {
  late stt.SpeechToText _speech;
  late FlutterTts _tts;
  bool _isListening = false;
  String _text = 'Press the microphone and start speaking';
  double _confidence = 1.0;
  
  // Simulated speed for Safety Lock testing
  double _currentSpeedKmph = 0.0;

  @override
  void initState() {
    super.initState();
    _speech = stt.SpeechToText();
    _tts = FlutterTts();
    _initTts();
  }
  
  Future<void> _initTts() async {
    await _tts.setLanguage("en-US");
    await _tts.setSpeechRate(0.5);
    await _tts.setVolume(1.0);
    await _tts.setPitch(1.0);
  }

  void _listen() async {
    if (!_isListening) {
      bool available = await _speech.initialize(
        onStatus: (val) => print('onStatus: $val'),
        onError: (val) => print('onError: $val'),
      );
      if (available) {
        setState(() => _isListening = true);
        _speech.listen(
          onResult: (val) => setState(() {
            _text = val.recognizedWords;
            if (val.hasConfidenceRating && val.confidence > 0) {
              _confidence = val.confidence;
            }
          }),
        );
      }
    } else {
      setState(() => _isListening = false);
      _speech.stop();
      _processCommand(_text);
    }
  }

  Future<void> _processCommand(String text) async {
    if (text.isEmpty || text == 'Press the microphone and start speaking') return;
    
    final api = Provider.of<ApiService>(context, listen: false);
    final response = await api.sendVoiceCommand(text);
    
    final reply = response['reply_text'] ?? 'I did not understand.';
    final action = response['action_type'];
    
    _speak(reply);
    
    // Handle specific actions (e.g. Navigation)
    if (action == 'START_NAV') {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Starting Navigation Overlay...')),
      );
    }
  }

  Future<void> _speak(String text) async {
    await _tts.speak(text);
  }

  @override
  Widget build(BuildContext context) {
    // Safety Lock check
    if (_currentSpeedKmph > 20.0) {
      return const SafetyLockScreen();
    }

    final api = Provider.of<ApiService>(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Delivery Copilot AI'),
        centerTitle: true,
        actions: [
          IconButton(
            icon: const Icon(Icons.speed),
            tooltip: 'Simulate Driving (Speed > 20)',
            onPressed: () {
              setState(() {
                _currentSpeedKmph = 25.0; // Triggers safety lock
              });
            },
          )
        ],
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.centerFloat,
      floatingActionButton: GestureDetector(
        onTapDown: (_) => _listen(),
        onTapUp: (_) => _listen(), // Toggle off
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 300),
          width: _isListening ? 100 : 80,
          height: _isListening ? 100 : 80,
          decoration: BoxDecoration(
            color: _isListening ? Theme.of(context).colorScheme.error : Theme.of(context).colorScheme.primary,
            shape: BoxShape.circle,
            boxShadow: [
              BoxShadow(
                color: Theme.of(context).colorScheme.primary.withOpacity(0.4),
                blurRadius: _isListening ? 20 : 10,
                spreadRadius: _isListening ? 10 : 2,
              )
            ],
          ),
          child: Icon(
            _isListening ? Icons.mic : Icons.mic_none,
            color: Theme.of(context).colorScheme.onPrimary,
            size: 40,
          ),
        ),
      ),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (api.isLoading) 
                const CircularProgressIndicator()
              else
                Text(
                  _text,
                  style: Theme.of(context).textTheme.headlineMedium,
                  textAlign: TextAlign.center,
                ),
              const SizedBox(height: 16),
              if (_isListening)
                Text(
                  'Confidence: ${(_confidence * 100.0).toStringAsFixed(1)}%',
                  style: Theme.of(context).textTheme.bodySmall,
                ),
            ],
          ),
        ),
      ),
    );
  }
}
