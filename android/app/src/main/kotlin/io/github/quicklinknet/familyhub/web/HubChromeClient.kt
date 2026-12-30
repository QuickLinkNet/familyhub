package io.github.quicklinknet.familyhub.web

import android.Manifest
import android.app.Activity
import android.net.Uri
import android.view.View
import android.view.ViewGroup
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.widget.FrameLayout
import io.github.quicklinknet.familyhub.HubServer

/** Alles, wofür die Seite das Gerät braucht: Mikrofon, Kamera, Dateien, ganzer Bildschirm. */
class HubChromeClient(
    private val activity: Activity,
    private val frame: FrameLayout,
    private val permissions: PermissionDesk,
    private val files: FileDesk,
) : WebChromeClient() {

    private var fullScreen: Pair<View, CustomViewCallback>? = null

    override fun onPermissionRequest(request: PermissionRequest) {
        val wanted = request.resources.mapNotNull { resource -> devices[resource]?.let { resource to it } }.toMap()
        if (wanted.isEmpty() || !HubServer.owns(request.origin)) { request.deny(); return }
        permissions.ask(wanted.values.toList()) { allowed ->
            val granted = wanted.filterValues { it in allowed }.keys
            // Ohne Kamera soll es mit Ton weitergehen. Die Seite fragt dann noch einmal nur nach dem Mikrofon.
            if (granted.size == wanted.size) request.grant(granted.toTypedArray()) else request.deny()
        }
    }

    override fun onShowFileChooser(view: WebView, done: ValueCallback<Array<Uri>>, wish: FileChooserParams): Boolean {
        files.choose(wish, done)
        return true
    }

    override fun onShowCustomView(view: View, callback: CustomViewCallback) {
        if (fullScreen != null) { callback.onCustomViewHidden(); return }
        fullScreen = view to callback
        frame.addView(view, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        hideBars(true)
    }

    override fun onHideCustomView() { leaveFullScreen() }

    /** @return `true`, wenn der ganze Bildschirm belegt war. */
    fun leaveFullScreen(): Boolean {
        val (view, callback) = fullScreen ?: return false
        fullScreen = null
        frame.removeView(view)
        hideBars(false)
        callback.onCustomViewHidden()
        return true
    }

    @Suppress("DEPRECATION")
    private fun hideBars(isHidden: Boolean) {
        val bars = View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        val decor = activity.window.decorView
        decor.systemUiVisibility = if (isHidden) decor.systemUiVisibility or bars else decor.systemUiVisibility and bars.inv()
    }

    private companion object {
        val devices = mapOf(
            PermissionRequest.RESOURCE_AUDIO_CAPTURE to Manifest.permission.RECORD_AUDIO,
            PermissionRequest.RESOURCE_VIDEO_CAPTURE to Manifest.permission.CAMERA,
        )
    }
}
