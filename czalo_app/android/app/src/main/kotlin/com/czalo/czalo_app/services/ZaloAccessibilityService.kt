package com.czalo.czalo_app.services

import android.accessibilityservice.AccessibilityService
import android.os.Handler
import android.os.Looper
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo
import io.flutter.plugin.common.EventChannel

class ZaloAccessibilityService : AccessibilityService() {

    companion object {
        var eventSink: EventChannel.EventSink? = null
        var isRunning = false
    }

    override fun onServiceConnected() {
        isRunning = true
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent) {
        if (event.packageName != "com.zing.zalo") return
        if (event.eventType != AccessibilityEvent.TYPE_WINDOW_CONTENT_CHANGED) return

        val root = rootInActiveWindow ?: return
        val text = extractMessageText(root) ?: return
        if (text.isBlank()) return

        Handler(Looper.getMainLooper()).post {
            eventSink?.success(
                mapOf(
                    "sender" to "zalo_accessibility",
                    "text" to text,
                    "timestamp" to System.currentTimeMillis(),
                    "source" to "accessibility",
                )
            )
        }
        root.recycle()
    }

    // Zalo view ID may change after app updates — monitor on each Zalo release
    private fun extractMessageText(root: AccessibilityNodeInfo): String? {
        val nodes = root.findAccessibilityNodeInfosByViewId("com.zing.zalo:id/message_text")
        return nodes.lastOrNull()?.text?.toString()
    }

    override fun onInterrupt() {
        isRunning = false
    }

    override fun onDestroy() {
        isRunning = false
        super.onDestroy()
    }
}
