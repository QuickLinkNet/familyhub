package io.github.quicklinknet.familyhub.web

import android.annotation.SuppressLint
import android.content.Context
import android.view.View
import android.webkit.WebView
import io.github.quicklinknet.familyhub.BuildConfig
import io.github.quicklinknet.familyhub.HubServer
import io.github.quicklinknet.familyhub.R

/** Ein Browserfenster nur für FamilyHub. */
@SuppressLint("SetJavaScriptEnabled")
fun createHubWebView(context: Context): WebView = WebView(context).apply {
    WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
    setBackgroundColor(context.getColor(R.color.canvas))
    overScrollMode = View.OVER_SCROLL_NEVER
    settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        useWideViewPort = true
        setSupportZoom(false)
        // FamilyHub ist für 100 Prozent gebaut und geprüft, genau wie im Browser.
        textZoom = 100
        // Ein Anruf muss klingeln, bevor jemand getippt hat.
        mediaPlaybackRequiresUserGesture = false
        allowFileAccess = false
        allowContentAccess = false
        userAgentString = "$userAgentString ${HubServer.AGENT}"
    }
}
