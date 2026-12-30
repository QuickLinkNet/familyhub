package io.github.quicklinknet.familyhub.calls

/** Wann es klingelt und wann Schluss ist. Kennt weder Netz noch Android und lässt sich deshalb einzeln prüfen. */
class RingState {

    sealed interface Step {
        /** Alles bleibt, wie es ist. */
        data object Stay : Step
        data class Ring(val call: FamilyCall) : Step
        /** Der Anruf ist weg: aufgegeben, abgelehnt oder an einem anderen Gerät angenommen. */
        data class Over(val call: FamilyCall) : Step
    }

    private var ringing: FamilyCall? = null
    /** Schon auf dem Bildschirm gewesen. Wer dann den Bildschirm ausmacht, will Ruhe. */
    private var seen: FamilyCall? = null
    /** Hat vielleicht niemand bemerkt. Endet er so, gehört er in die Meldungen. */
    private var unnoticed: FamilyCall? = null

    val isRinging get() = ringing != null

    /** @param call was der Server gerade meldet */
    fun next(call: FamilyCall?): Step {
        if (call != null && call.id == seen?.id) { unnoticed = call; return Step.Stay }
        val before = ringing ?: unnoticed
        ringing = call
        unnoticed = null
        return when {
            call?.id == before?.id -> Step.Stay
            call != null -> Step.Ring(call)
            else -> Step.Over(before!!)
        }
    }

    /**
     * FamilyHub ist offen und klingelt selbst weiter.
     * @param isLocked Von selbst über dem Sperrbildschirm aufgegangen: Das Gerät kann auch allein auf dem Tisch liegen.
     */
    fun handOver(isLocked: Boolean) {
        if (isLocked) unnoticed = ringing ?: unnoticed
        seen = ringing ?: seen
        ringing = null
    }
}
