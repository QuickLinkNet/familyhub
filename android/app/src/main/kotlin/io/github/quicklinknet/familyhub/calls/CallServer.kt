package io.github.quicklinknet.familyhub.calls

import io.github.quicklinknet.familyhub.HubServer
import org.json.JSONObject
import java.io.IOException

/** Dieselben Schnittstellen, die auch die Seite benutzt. */
object CallServer {

    /** Am Server ist niemand angemeldet. */
    class SignedOut : IOException()

    private const val DEVICE = "familyhub-app"

    /** Klingelt es gerade bei mir? */
    @Throws(IOException::class)
    fun incoming(): FamilyCall? = FamilyCall.from(read("/calls/incoming"))

    @Throws(IOException::class)
    fun quietHours(): QuietHours? = QuietHours.from(read("/profile-preferences"))

    @Throws(IOException::class)
    fun wasMissed(call: FamilyCall): Boolean = read("/calls/${call.id}?device=$DEVICE")?.optString("outcome") == "missed"

    @Throws(IOException::class)
    fun decline(callId: String) {
        val token = read("/auth/me")?.optString("csrfToken").orEmpty()
        HubServer.post("/calls/$callId/end", JSONObject().put("device", DEVICE), token)
    }

    private fun read(path: String): JSONObject? {
        val answer = HubServer.get(path)
        if (answer.isSignedOut) throw SignedOut()
        if (answer.status >= 400) throw IOException("HTTP ${answer.status}")
        return answer.data()
    }
}
