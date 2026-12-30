import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val local = Properties().apply {
    rootProject.file("local.properties").takeIf { it.exists() }?.reader()?.use { load(it) }
}

/** Reihenfolge: Umgebung, local.properties, Beispieladresse. So steht keine echte Adresse im Repository. */
fun setting(environment: String, property: String, fallback: String): String =
    System.getenv(environment) ?: local.getProperty(property) ?: fallback

android {
    namespace = "io.github.quicklinknet.familyhub"
    compileSdk = 34
    buildToolsVersion = "34.0.0"

    defaultConfig {
        applicationId = "io.github.quicklinknet.familyhub"
        // Fire OS 6 ist Android 7.1. Ältere Tablets können FamilyHub ohnehin nicht anzeigen.
        minSdk = 25
        targetSdk = 34
        versionCode = setting("FAMILYHUB_APP_CODE", "familyhub.code", "1").toInt()
        versionName = "0.1.$versionCode"
        buildConfigField("String", "SERVER", "\"${setting("FAMILYHUB_URL", "familyhub.url", "https://familyhub.example.org").trimEnd('/')}\"")
    }

    buildFeatures { buildConfig = true }

    buildTypes {
        // Die Probe liegt neben der späteren App und lässt sich wegwerfen, ohne ihr in die Quere zu kommen.
        debug {
            applicationIdSuffix = ".probe"
            versionNameSuffix = "-probe"
        }
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }

    testOptions { unitTests.isReturnDefaultValues = true }
}

dependencies {
    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
}
