package io.github.quicklinknet.familyhub

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.webkit.CookieManager
import android.webkit.WebView
import android.widget.FrameLayout
import io.github.quicklinknet.familyhub.calls.CallNotices
import io.github.quicklinknet.familyhub.calls.CallWatchService
import io.github.quicklinknet.familyhub.calls.LockScreenPass
import io.github.quicklinknet.familyhub.web.FileDesk
import io.github.quicklinknet.familyhub.web.HubChromeClient
import io.github.quicklinknet.familyhub.web.HubNotice
import io.github.quicklinknet.familyhub.web.HubWebClient
import io.github.quicklinknet.familyhub.web.PageRest
import io.github.quicklinknet.familyhub.web.PermissionDesk
import io.github.quicklinknet.familyhub.web.answerCall
import io.github.quicklinknet.familyhub.web.createHubWebView
import io.github.quicklinknet.familyhub.web.isOutdated
import io.github.quicklinknet.familyhub.web.show

/** Das eine Fenster der App: FamilyHub ohne Adresszeile. */
class MainActivity : Activity() {

    private val permissions = PermissionDesk(this)
    private val files = FileDesk(this, permissions)
    private val lockScreen = LockScreenPass(this)
    private lateinit var web: WebView
    private lateinit var chrome: HubChromeClient
    private lateinit var rest: PageRest

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val frame = FrameLayout(this)
        chrome = HubChromeClient(this, frame, permissions, files)
        web = createHubWebView(this).apply {
            webChromeClient = chrome
            webViewClient = HubWebClient(this@MainActivity, onGone = ::recreate)
        }
        rest = PageRest(web)
        frame.addView(web)
        setContentView(frame)
        when {
            web.isOutdated() -> web.show(HubNotice.OUTDATED)
            savedInstanceState == null || web.restoreState(savedInstanceState) == null -> web.loadUrl(HubServer.page(reasonOf(intent).path))
        }
        showForCall(intent)
        askForNotices()
        CallWatchService.start(this)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        showForCall(intent)
    }

    override fun onStart() {
        super.onStart()
        (application as HubApp).isOnScreen = true
        CallNotices(this).stopRinging()
        rest.end()
    }

    override fun onPause() {
        super.onPause()
        CallWatchService.start(this)
    }

    override fun onStop() {
        super.onStop()
        (application as HubApp).isOnScreen = false
        // Sonst wäre nach einem Neustart die Anmeldung weg.
        CookieManager.getInstance().flush()
        lockScreen.close()
        rest.begin()
    }

    override fun onDestroy() {
        rest.end()
        web.destroy()
        super.onDestroy()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    @Deprecated("Der Nachfolger braucht Android 13")
    override fun onBackPressed() {
        when {
            chrome.leaveFullScreen() -> Unit
            web.canGoBack() -> web.goBack()
            else -> moveTaskToBack(true)
        }
    }

    override fun onRequestPermissionsResult(requestCode: Int, names: Array<out String>, results: IntArray) =
        permissions.answer(requestCode)

    @Deprecated("Der Nachfolger braucht eine Bibliothek")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) =
        files.answer(requestCode, resultCode, data)

    /** Nur wenn es wirklich klingelt. Sonst könnte eine fremde App FamilyHub am Sperrbildschirm vorbei öffnen. */
    private fun showForCall(intent: Intent) {
        val reason = reasonOf(intent)
        if (!(application as HubApp).isRinging || reason != Reason.RINGING && reason != Reason.ANSWER) return
        lockScreen.open()
        if (reason == Reason.ANSWER) web.answerCall()
    }

    private fun askForNotices() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) permissions.ask(listOf(Manifest.permission.POST_NOTIFICATIONS)) {}
    }

    /** Warum sich FamilyHub öffnet und wo es dann anfängt. */
    enum class Reason(val path: String) { HOME("/"), CALLS("/calls"), RINGING("/calls"), ANSWER("/calls") }

    companion object {
        private const val REASON = "reason"

        private fun reasonOf(intent: Intent) = Reason.entries.find { it.name == intent.getStringExtra(REASON) } ?: Reason.HOME

        fun intent(context: Context, reason: Reason): Intent =
            Intent(context, MainActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                .putExtra(REASON, reason.name)
    }
}
