package io.openflocon.demoshop

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import io.openflocon.demoshop.data.PremiumRepository
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.toList
import kotlinx.coroutines.launch
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner

@OptIn(ExperimentalCoroutinesApi::class)
@RunWith(RobolectricTestRunner::class)
class PremiumRepositoryTest {
    @Test
    fun isPremiumEmitsFalseThenTrueWithoutRestart() = runTest(UnconfinedTestDispatcher()) {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val prefs = context.getSharedPreferences("user_prefs", Context.MODE_PRIVATE)
        prefs.edit().clear().commit()
        val repo = PremiumRepository(prefs)

        val emitted = mutableListOf<Boolean>()
        val job: Job = launch { repo.isPremium.toList(emitted) }
        assertEquals(listOf(false), emitted)

        prefs.edit().putBoolean("isPremium", true).commit()
        assertEquals(listOf(false, true), emitted)
        job.cancel()
    }
}
