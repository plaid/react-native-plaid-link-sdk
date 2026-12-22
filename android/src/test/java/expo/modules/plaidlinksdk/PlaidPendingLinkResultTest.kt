package expo.modules.plaidlinksdk

import com.plaid.link.result.LinkResult
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test

class PlaidPendingLinkResultTest {
  private val success = mapOf<String, Any>("publicToken" to "public-sandbox-token")
  private val exit = mapOf<String, Any>("metadata" to mapOf("linkSessionId" to "session-id"))

  @Before
  fun clearPendingResult() {
    PlaidPendingLinkResult.consume()
  }

  @Test
  fun returnsNullWhenNothingIsPending() {
    assertNull(PlaidPendingLinkResult.consume())
  }

  @Test
  fun wrapsSuccessWithItsType() {
    PlaidPendingLinkResult.storeSuccess(success)

    assertEquals(
      mapOf("type" to "success", "success" to success),
      PlaidPendingLinkResult.consume(),
    )
  }

  @Test
  fun wrapsExitWithItsType() {
    PlaidPendingLinkResult.storeExit(exit)

    assertEquals(
      mapOf("type" to "exit", "exit" to exit),
      PlaidPendingLinkResult.consume(),
    )
  }

  @Test
  fun handsEachResultOutOnce() {
    PlaidPendingLinkResult.storeSuccess(success)
    PlaidPendingLinkResult.consume()

    assertNull(PlaidPendingLinkResult.consume())
  }

  @Test
  fun keepsOnlyTheLatestResult() {
    PlaidPendingLinkResult.storeSuccess(success)
    PlaidPendingLinkResult.storeExit(exit)

    assertEquals("exit", PlaidPendingLinkResult.consume()?.get("type"))
  }

  @Test
  fun embeddedDispatcherReportsWhetherAViewIsListening() {
    val handler: (LinkResult) -> Unit = {}
    assertFalse(PlaidEmbeddedResultDispatcher.hasHandlers)

    PlaidEmbeddedResultDispatcher.register(handler)
    assertTrue(PlaidEmbeddedResultDispatcher.hasHandlers)

    PlaidEmbeddedResultDispatcher.unregister(handler)
    assertFalse(PlaidEmbeddedResultDispatcher.hasHandlers)
  }
}
