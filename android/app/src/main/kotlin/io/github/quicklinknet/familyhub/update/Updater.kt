package io.github.quicklinknet.familyhub.update

import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import io.github.quicklinknet.familyhub.BuildConfig
import io.github.quicklinknet.familyhub.HubServer
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.DigestInputStream
import java.security.MessageDigest

/**
 * Holt eine neue Hülle vom eigenen Server. FamilyHub selbst braucht das nicht: Die Seite kommt immer frisch vom Server.
 * Android nimmt nur an, was mit demselben Schlüssel unterschrieben ist. Ab Android 12 geht es ohne Nachfrage.
 */
class Updater(private val context: Context) {

    private val memory = context.getSharedPreferences("update", Context.MODE_PRIVATE)

    /** Nur aufrufen, wenn niemand auf FamilyHub schaut: Beim Einspielen beendet Android die App. */
    fun runIfDue() {
        val now = System.currentTimeMillis()
        if (now - memory.getLong(CHECKED_AT, 0) in 0 until EVERY_MS) return
        memory.edit().putLong(CHECKED_AT, now).apply()
        try {
            val release = latest() ?: return
            if (release.isNewerThan(BuildConfig.VERSION_CODE)) install(download(release))
        } catch (_: IOException) { /* Beim nächsten Mal wieder. */
        } catch (_: RuntimeException) { /* Android lehnt ab. Das Klingeln darf daran nie scheitern. */ }
    }

    private fun latest(): Release? = open("android.json") { connection ->
        if (connection.responseCode == HttpURLConnection.HTTP_OK) Release.parse(connection.inputStream.bufferedReader().use { it.readText() }) else null
    }

    private fun download(release: Release): File {
        val file = File(context.cacheDir, "update.apk")
        val digest = MessageDigest.getInstance("SHA-256")
        open(release.file) { connection ->
            if (connection.responseCode != HttpURLConnection.HTTP_OK) throw IOException("HTTP ${connection.responseCode}")
            DigestInputStream(connection.inputStream, digest).use { from -> file.outputStream().use { from.copyTo(it) } }
        }
        val sum = digest.digest().joinToString("") { "%02x".format(it) }
        if (sum != release.sha256) { file.delete(); throw IOException("Prüfsumme passt nicht") }
        return file
    }

    private fun install(file: File) {
        val installer = context.packageManager.packageInstaller
        // Reste abgebrochener Versuche belegen sonst Speicher.
        installer.mySessions.forEach { try { installer.abandonSession(it.sessionId) } catch (_: SecurityException) { /* Schon weg. */ } }
        val wish = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL).apply {
            setAppPackageName(context.packageName)
            setSize(file.length())
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
        }
        installer.openSession(installer.createSession(wish)).use { session ->
            session.openWrite("familyhub", 0, file.length()).use { target ->
                file.inputStream().use { it.copyTo(target) }
                session.fsync(target)
            }
            session.commit(answer().intentSender)
        }
        file.delete()
    }

    /** Android trägt hier ein, wie es ausgegangen ist, deshalb darf der Auftrag veränderlich sein. */
    private fun answer(): PendingIntent {
        val mutable = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0
        return PendingIntent.getBroadcast(context, 0, Intent(context, InstallReceiver::class.java), PendingIntent.FLAG_UPDATE_CURRENT or mutable)
    }

    private fun <T> open(file: String, read: (HttpURLConnection) -> T): T {
        val connection = URL(HubServer.page("/app/$file")).openConnection() as HttpURLConnection
        connection.connectTimeout = TIMEOUT
        connection.readTimeout = TIMEOUT
        connection.useCaches = false
        connection.setRequestProperty("User-Agent", HubServer.AGENT)
        return try { read(connection) } finally { connection.disconnect() }
    }

    private companion object {
        const val CHECKED_AT = "checkedAt"
        const val EVERY_MS = 6 * 60 * 60_000L
        const val TIMEOUT = 20_000
    }
}
