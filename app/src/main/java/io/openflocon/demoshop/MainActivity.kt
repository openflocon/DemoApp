package io.openflocon.demoshop

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.ShoppingCart
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import androidx.navigation.navDeepLink
import io.openflocon.demoshop.ui.ShopTheme
import io.openflocon.demoshop.ui.account.AccountScreen
import io.openflocon.demoshop.ui.cart.CartScreen
import io.openflocon.demoshop.ui.catalog.CatalogScreen
import io.openflocon.demoshop.ui.product.ProductScreen

private data class Tab(val route: String, val label: String, val icon: ImageVector)

private val tabs = listOf(
    Tab("catalog", "Catalogue", Icons.Filled.Storefront),
    Tab("cart", "Panier", Icons.Filled.ShoppingCart),
    Tab("account", "Compte", Icons.Filled.Person),
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            ShopTheme {
                val nav = rememberNavController()
                DisposableEffect(nav) {
                    val listener = androidx.core.util.Consumer<android.content.Intent> { nav.handleDeepLink(it) }
                    addOnNewIntentListener(listener)
                    onDispose { removeOnNewIntentListener(listener) }
                }
                val backStack by nav.currentBackStackEntryAsState()
                val dest = backStack?.destination
                Scaffold(
                    bottomBar = {
                        if (tabs.any { t -> dest?.hierarchy?.any { it.route == t.route } == true }) {
                            NavigationBar {
                                tabs.forEach { t ->
                                    NavigationBarItem(
                                        selected = dest?.hierarchy?.any { it.route == t.route } == true,
                                        onClick = {
                                            nav.navigate(t.route) {
                                                popUpTo(nav.graph.findStartDestination().id) { saveState = true }
                                                launchSingleTop = true
                                                restoreState = true
                                            }
                                        },
                                        icon = { Icon(t.icon, t.label) },
                                        label = { Text(t.label) },
                                    )
                                }
                            }
                        }
                    },
                ) { padding ->
                    NavHost(nav, startDestination = "catalog", modifier = Modifier.padding(padding)) {
                        composable("catalog", deepLinks = listOf(navDeepLink { uriPattern = "floconshop://catalog" })) {
                            CatalogScreen(onProduct = { nav.navigate("product/$it") })
                        }
                        composable(
                            "product/{id}",
                            arguments = listOf(navArgument("id") { type = NavType.IntType }),
                            deepLinks = listOf(navDeepLink { uriPattern = "floconshop://product/{id}" }),
                        ) {
                            ProductScreen(
                                id = it.arguments!!.getInt("id"),
                                onBack = { nav.popBackStack() },
                                onProduct = { id -> nav.navigate("product/$id") },
                            )
                        }
                        composable("cart", deepLinks = listOf(navDeepLink { uriPattern = "floconshop://cart" })) { CartScreen() }
                        composable("account", deepLinks = listOf(navDeepLink { uriPattern = "floconshop://account" })) { AccountScreen() }
                    }
                }
            }
        }
    }
}
