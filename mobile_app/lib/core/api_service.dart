import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

class ApiService extends ChangeNotifier {
  // Use 10.0.2.2 for Android emulator to access localhost, 
  // or your local IP (e.g. 192.168.x.x) for physical device.
  final String baseUrl = 'http://10.0.2.2:8000/api/v1';
  
  bool _isLoading = false;
  bool get isLoading => _isLoading;

  Future<Map<String, dynamic>> sendVoiceCommand(String transcription) async {
    _isLoading = true;
    notifyListeners();
    
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/voice/command'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'transcription': transcription,
          'driver_id': 'driver_001'
        }),
      );

      if (response.statusCode == 200) {
        return jsonDecode(response.body);
      } else {
        throw Exception('Failed to send command: ${response.statusCode}');
      }
    } catch (e) {
      if (kDebugMode) {
        print("API Error: $e");
      }
      return {
        'reply_text': 'I could not reach the server right now.',
        'action_type': 'ERROR',
        'data': null
      };
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}
