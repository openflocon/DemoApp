package io.openflocon.demoshop.data

import android.content.SharedPreferences
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.distinctUntilChanged

const val KEY_IS_PREMIUM = "isPremium"
const val KEY_ONBOARDING_DONE = "onboarding_done"
const val KEY_CURRENCY = "currency"

class PremiumRepository(private val prefs: SharedPreferences) {
    val isPremium: Flow<Boolean> = callbackFlow {
        val listener = SharedPreferences.OnSharedPreferenceChangeListener { p, key ->
            if (key == KEY_IS_PREMIUM || key == null) trySend(p.getBoolean(KEY_IS_PREMIUM, false))
        }
        prefs.registerOnSharedPreferenceChangeListener(listener)
        trySend(prefs.getBoolean(KEY_IS_PREMIUM, false))
        awaitClose { prefs.unregisterOnSharedPreferenceChangeListener(listener) }
    }.distinctUntilChanged()
}

/** Writes the defaults once so every key is visible in Flocon's preferences viewer. */
fun SharedPreferences.ensureDefaults() {
    val e = edit()
    if (!contains(KEY_IS_PREMIUM)) e.putBoolean(KEY_IS_PREMIUM, false)
    if (!contains(KEY_ONBOARDING_DONE)) e.putBoolean(KEY_ONBOARDING_DONE, true)
    if (!contains(KEY_CURRENCY)) e.putString(KEY_CURRENCY, "EUR")
    e.apply()
}
