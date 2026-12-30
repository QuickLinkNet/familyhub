package io.github.quicklinknet.familyhub.web

import android.app.Activity
import android.content.pm.PackageManager

/** Fragt Android nach Erlaubnissen und sagt Bescheid, was am Ende erlaubt ist. */
class PermissionDesk(private val activity: Activity) {

    private class Question(val names: List<String>, val done: (Set<String>) -> Unit)

    private val open = mutableMapOf<Int, Question>()
    private var lastCode = 100

    fun ask(names: List<String>, done: (allowed: Set<String>) -> Unit) {
        val missing = names.filterNot(::isAllowed)
        if (missing.isEmpty()) { done(names.toSet()); return }
        lastCode += 1
        open[lastCode] = Question(names, done)
        activity.requestPermissions(missing.toTypedArray(), lastCode)
    }

    fun answer(code: Int) {
        val question = open.remove(code) ?: return
        question.done(question.names.filter(::isAllowed).toSet())
    }

    private fun isAllowed(name: String) = activity.checkSelfPermission(name) == PackageManager.PERMISSION_GRANTED
}
