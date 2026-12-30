package io.github.quicklinknet.familyhub.web

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import io.github.quicklinknet.familyhub.HubServer

/** Bleibt bei FamilyHub, schickt fremde Links in den Browser und hilft, wenn das Netz weg ist. */
class HubWebClient(private val activity: Activity, private val onGone: () -> Unit) : WebViewClient() {

    override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        if (HubServer.owns(request.url)) return false
        try {
            activity.startActivity(Intent(Intent.ACTION_VIEW, request.url).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        } catch (_: ActivityNotFoundException) { /* Kein Programm dafür da, dann passiert eben nichts. */ }
        return true
    }

    override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
        if (request.isForMainFrame) view.show(HubNotice.OFFLINE)
    }

    /** Auf Tablets mit wenig Speicher räumt Android das Fenster weg. Dann neu öffnen statt abstürzen. */
    override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
        onGone()
        return true
    }
}
