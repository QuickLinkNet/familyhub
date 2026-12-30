package io.github.quicklinknet.familyhub

import android.net.Uri
import android.webkit.CookieManager
import org.json.JSONException
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/** Der eigene Server. Die Anmeldung kommt aus dem Fenster mit FamilyHub, hier wird nie eine PIN gespeichert. */
object HubServer {

    const val AGENT = "FamilyHubApp/${BuildConfig.VERSION_NAME}"
    private const val TIMEOUT = 12_000
    private val home: Uri = Uri.parse(BuildConfig.SERVER)

    class Answer(val status: Int, private val body: String) {
        val isSignedOut get() = status == 401

        /** Was der Server mitschickt. `null`, wenn nichts da ist oder keine FamilyHub-Antwort kam. */
        fun data(): JSONObject? = try { JSONObject(body).optJSONObject("data") } catch (_: JSONException) { null }
    }

    fun page(path: String) = BuildConfig.SERVER + path

    /** Gehört die Adresse zu FamilyHub? Alles andere öffnet der Browser. */
    fun owns(address: Uri): Boolean =
        address.scheme == home.scheme && address.host == home.host && address.port == home.port

    @Throws(IOException::class)
    fun get(path: String): Answer = request("GET", path, null, null)

    @Throws(IOException::class)
    fun post(path: String, body: JSONObject, token: String): Answer = request("POST", path, body, token)

    private fun request(method: String, path: String, body: JSONObject?, token: String?): Answer {
        val address = page("/api/v1$path")
        val cookies = CookieManager.getInstance()
        val connection = URL(address).openConnection() as HttpURLConnection
        try {
            connection.requestMethod = method
            connection.connectTimeout = TIMEOUT
            connection.readTimeout = TIMEOUT
            connection.instanceFollowRedirects = false
            connection.setRequestProperty("Accept", "application/json")
            connection.setRequestProperty("User-Agent", AGENT)
            cookies.getCookie(address)?.let { connection.setRequestProperty("Cookie", it) }
            token?.let { connection.setRequestProperty("X-CSRF-Token", it) }
            if (body != null) {
                connection.doOutput = true
                connection.setRequestProperty("Content-Type", "application/json")
                connection.outputStream.use { it.write(body.toString().toByteArray()) }
            }
            val status = connection.responseCode
            connection.headerFields["Set-Cookie"]?.forEach { cookies.setCookie(address, it) }
            val stream = if (status < 400) connection.inputStream else connection.errorStream
            return Answer(status, stream?.bufferedReader()?.use { it.readText() }.orEmpty())
        } finally {
            connection.disconnect()
        }
    }
}
