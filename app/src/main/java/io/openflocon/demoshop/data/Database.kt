package io.openflocon.demoshop.data

import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase
import androidx.sqlite.db.SupportSQLiteDatabase
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "cart_items")
data class CartItem(
    @PrimaryKey val productId: Int,
    val title: String,
    val qty: Int,
    val unitPrice: Double,
)

@Entity(tableName = "orders")
data class OrderEntity(
    @PrimaryKey val id: String,
    val date: String,
    val total: Double,
    val status: String,
)

@Dao
interface ShopDao {
    @Query("SELECT * FROM cart_items ORDER BY title")
    fun cart(): Flow<List<CartItem>>

    @Query("SELECT * FROM cart_items WHERE productId = :id")
    suspend fun cartItem(id: Int): CartItem?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(item: CartItem)

    @Query("DELETE FROM cart_items WHERE productId = :id")
    suspend fun remove(id: Int)

    @Query("DELETE FROM cart_items")
    suspend fun clearCart()

    @Query("SELECT * FROM orders ORDER BY date DESC")
    fun orders(): Flow<List<OrderEntity>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertOrder(order: OrderEntity)
}

@Database(entities = [CartItem::class, OrderEntity::class], version = 1, exportSchema = false)
abstract class ShopDatabase : RoomDatabase() {
    abstract fun dao(): ShopDao

    companion object {
        const val NAME = "shop.db"

        /** First-create seed: 3 orders (mirroring orders.json) and 2 cart items. */
        val seed = object : Callback() {
            override fun onCreate(db: SupportSQLiteDatabase) {
                db.execSQL("INSERT INTO orders (id, date, total, status) VALUES ('ord-5001', '2026-10-04', 129.9, 'DELIVERED')")
                db.execSQL("INSERT INTO orders (id, date, total, status) VALUES ('ord-5002', '2026-11-18', 115.3, 'SHIPPED')")
                db.execSQL("INSERT INTO orders (id, date, total, status) VALUES ('ord-5003', '2026-11-29', 139.0, 'PROCESSING')")
                db.execSQL("INSERT INTO cart_items (productId, title, qty, unitPrice) VALUES (2, 'Enceinte Pulse Mini', 1, 59.0)")
                db.execSQL("INSERT INTO cart_items (productId, title, qty, unitPrice) VALUES (14, 'Chargeur Volt 65W', 2, 34.9)")
            }
        }
    }
}
