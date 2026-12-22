package expo.modules.plaidlinksdk

/**
 * Holds a Link result that reached the module when no session or embedded view
 * in this process was waiting for it. That happens when Android kills the app
 * while Link is open: Link finishes in a new process whose JavaScript has not
 * created a session, so the usual success and exit events have no listener.
 *
 * The result is kept in memory only. It arrives in the new process, so nothing
 * has to survive a restart, and the public token never touches disk.
 */
internal object PlaidPendingLinkResult {
  private var pending: Map<String, Any>? = null

  @Synchronized
  fun storeSuccess(success: Map<String, Any>) {
    pending = mapOf("type" to "success", "success" to success)
  }

  @Synchronized
  fun storeExit(exit: Map<String, Any>) {
    pending = mapOf("type" to "exit", "exit" to exit)
  }

  @Synchronized
  fun consume(): Map<String, Any>? {
    val result = pending
    pending = null
    return result
  }
}
