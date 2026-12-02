package io.openflocon.demoshop

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.content.IntentFilter
import android.database.Cursor
import android.net.Uri

/** Debug only: registers the BROWSE_ALL receiver at process start. */
class DebugReceiverInstaller : ContentProvider() {
    override fun onCreate(): Boolean {
        val ctx = context!!
        ctx.registerReceiver(
            BrowseAllReceiver(),
            IntentFilter("io.openflocon.demoshop.BROWSE_ALL"),
            Context.RECEIVER_EXPORTED,
        )
        return true
    }

    override fun query(uri: Uri, p: Array<String>?, s: String?, a: Array<String>?, o: String?): Cursor? = null
    override fun getType(uri: Uri): String? = null
    override fun insert(uri: Uri, values: ContentValues?): Uri? = null
    override fun delete(uri: Uri, s: String?, a: Array<String>?) = 0
    override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<String>?) = 0
}
