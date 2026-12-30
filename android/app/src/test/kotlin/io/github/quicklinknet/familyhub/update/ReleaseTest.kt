package io.github.quicklinknet.familyhub.update

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class ReleaseTest {

    private val sum = "a".repeat(64)

    @Test
    fun `erkennt eine neuere Version`() {
        val release = Release.parse("""{"code":7,"file":"familyhub-7.apk","sha256":"${sum.uppercase()}"}""")!!
        assertEquals(sum, release.sha256)
        assertTrue(release.isNewerThan(6))
        assertFalse(release.isNewerThan(7))
    }

    @Test
    fun `nimmt nichts Fremdes an`() {
        assertNull(Release.parse("<!doctype html>"))
        assertNull(Release.parse("""{"code":7,"file":"https://example.org/x.apk","sha256":"$sum"}"""))
        assertNull(Release.parse("""{"code":7,"file":"../x.apk","sha256":"$sum"}"""))
        assertNull(Release.parse("""{"code":7,"file":"x.apk","sha256":"kurz"}"""))
        assertNull(Release.parse("""{"file":"x.apk","sha256":"$sum"}"""))
    }
}
