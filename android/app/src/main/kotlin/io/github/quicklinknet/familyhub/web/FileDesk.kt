package io.github.quicklinknet.familyhub.web

import android.Manifest
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.MediaStore
import android.webkit.ValueCallback
import android.webkit.WebChromeClient.FileChooserParams

/** Bilder und Dateien für FamilyHub: aus dem Gerät oder frisch fotografiert. */
class FileDesk(private val activity: Activity, private val permissions: PermissionDesk) {

    private var waiting: ValueCallback<Array<Uri>>? = null
    private var photo: Uri? = null

    fun choose(wish: FileChooserParams, done: ValueCallback<Array<Uri>>) {
        finish(null)
        waiting = done
        if (wish.isCaptureEnabled && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            permissions.ask(listOf(Manifest.permission.CAMERA)) { allowed -> if (allowed.isEmpty() || !takePhoto()) pick(wish) }
        } else pick(wish)
    }

    fun answer(code: Int, result: Int, data: Intent?) {
        val isDone = result == Activity.RESULT_OK
        when (code) {
            PICK -> finish(if (isDone) FileChooserParams.parseResult(result, data) ?: chosenFrom(data) else null)
            CAPTURE -> {
                val taken = photo
                photo = null
                if (!isDone && taken != null) activity.contentResolver.delete(taken, null, null)
                finish(if (isDone && taken != null) arrayOf(taken) else null)
            }
        }
    }

    private fun takePhoto(): Boolean {
        val name = ContentValues().apply { put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg") }
        val target = activity.contentResolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, name) ?: return false
        photo = target
        val camera = Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, target)
        if (open(camera, CAPTURE)) return true
        photo = null
        activity.contentResolver.delete(target, null, null)
        return false
    }

    private fun pick(wish: FileChooserParams) {
        val picker = wish.createIntent().putExtra(Intent.EXTRA_ALLOW_MULTIPLE, wish.mode == FileChooserParams.MODE_OPEN_MULTIPLE)
        if (!open(picker, PICK)) finish(null)
    }

    private fun open(intent: Intent, code: Int): Boolean =
        try { activity.startActivityForResult(intent, code); true } catch (_: ActivityNotFoundException) { false }

    private fun chosenFrom(data: Intent?): Array<Uri>? {
        val clip = data?.clipData ?: return null
        return Array(clip.itemCount) { clip.getItemAt(it).uri }
    }

    /** Die Seite wartet auf genau eine Antwort, auch wenn niemand etwas ausgesucht hat. */
    private fun finish(chosen: Array<Uri>?) {
        waiting?.onReceiveValue(chosen)
        waiting = null
    }

    private companion object {
        const val PICK = 11
        const val CAPTURE = 12
    }
}
