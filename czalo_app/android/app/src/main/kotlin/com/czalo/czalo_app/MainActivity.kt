package com.czalo.czalo_app

import android.content.Intent
import android.provider.Settings
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodChannel
import com.czalo.czalo_app.services.ZaloAccessibilityService

class MainActivity : FlutterActivity() {

    companion object {
        const val A11Y_EVENT_CHANNEL = "com.czalo.czalo_app/accessibility"
        const val A11Y_METHOD_CHANNEL = "com.czalo.czalo_app/accessibility_status"
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)

        // EventChannel: streams accessibility events to Dart
        EventChannel(flutterEngine.dartExecutor.binaryMessenger, A11Y_EVENT_CHANNEL)
            .setStreamHandler(object : EventChannel.StreamHandler {
                override fun onListen(arguments: Any?, events: EventChannel.EventSink?) {
                    ZaloAccessibilityService.eventSink = events
                }
                override fun onCancel(arguments: Any?) {
                    ZaloAccessibilityService.eventSink = null
                }
            })

        // MethodChannel: status checks + open settings
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, A11Y_METHOD_CHANNEL)
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "isEnabled" -> result.success(ZaloAccessibilityService.isRunning)
                    "openAccessibilitySettings" -> {
                        startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
                        result.success(null)
                    }
                    else -> result.notImplemented()
                }
            }
    }
}
