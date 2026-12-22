import { Platform } from "react-native";

import {
  LinkSuccess,
  PendingLinkResult,
} from "../ReactNativePlaidLinkSdk.types";
import NativePlaidModule from "../ReactNativePlaidLinkSdkModule";
import {
  addPendingLinkResultListener,
  createPlaidLinkSession,
  getPendingLinkResult,
} from "../index";

jest.mock("react-native", () => ({
  Platform: {
    OS: "android",
  },
}));

const consumeMock = NativePlaidModule.consumePendingLinkResult as jest.Mock;

const linkSuccess: LinkSuccess = {
  publicToken: "public-sandbox-token",
  metadata: { accounts: [], linkSessionId: "session-1" },
};

const pendingSuccess: PendingLinkResult = {
  type: "success",
  success: linkSuccess,
};

const pendingExit: PendingLinkResult = {
  type: "exit",
  exit: { metadata: { linkSessionId: "session-2" } },
};

const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

function pendingListenerCount(): number {
  return (NativePlaidModule as any).__getListenerCount(
    "PlaidLink.onPendingResult",
  );
}

describe("pending Link result", () => {
  beforeEach(async () => {
    (Platform as any).OS = "android";
    consumeMock.mockReset();
    consumeMock.mockResolvedValue(null);
    // Drain anything a previous test left in the JavaScript-side buffer.
    await getPendingLinkResult();
    jest.clearAllMocks();
  });

  describe("getPendingLinkResult", () => {
    it("resolves the result the native module was holding", async () => {
      consumeMock.mockResolvedValueOnce(pendingSuccess);

      await expect(getPendingLinkResult()).resolves.toEqual(pendingSuccess);
      expect(consumeMock).toHaveBeenCalledTimes(1);
    });

    it.each([null, undefined])(
      "resolves null when the native module returns %s",
      async (nativeValue) => {
        consumeMock.mockResolvedValueOnce(nativeValue);

        await expect(getPendingLinkResult()).resolves.toBeNull();
      },
    );

    it("resolves null on iOS without calling the native module", async () => {
      (Platform as any).OS = "ios";

      await expect(getPendingLinkResult()).resolves.toBeNull();
      expect(consumeMock).not.toHaveBeenCalled();
    });
  });

  describe("addPendingLinkResultListener", () => {
    it("delivers a result that was already waiting", async () => {
      consumeMock.mockResolvedValueOnce(pendingSuccess);
      const listener = jest.fn();

      const subscription = addPendingLinkResultListener(listener);
      await flushPromises();

      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(pendingSuccess);
      subscription.remove();
    });

    it("delivers a result that arrives after registration", async () => {
      const listener = jest.fn();
      const subscription = addPendingLinkResultListener(listener);
      await flushPromises();
      expect(listener).not.toHaveBeenCalled();

      consumeMock.mockResolvedValueOnce(pendingExit);
      (NativePlaidModule as any).__triggerEvent("PlaidLink.onPendingResult");
      await flushPromises();

      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener).toHaveBeenCalledWith(pendingExit);
      subscription.remove();
    });

    it("stops delivering and unsubscribes once removed", async () => {
      const listener = jest.fn();
      const subscription = addPendingLinkResultListener(listener);
      await flushPromises();
      expect(pendingListenerCount()).toBe(1);

      subscription.remove();

      expect(pendingListenerCount()).toBe(0);
      consumeMock.mockResolvedValueOnce(pendingSuccess);
      (NativePlaidModule as any).__triggerEvent("PlaidLink.onPendingResult");
      await flushPromises();
      expect(listener).not.toHaveBeenCalled();
    });

    it("shares one native subscription across listeners", async () => {
      const first = jest.fn();
      const second = jest.fn();
      const firstSubscription = addPendingLinkResultListener(first);
      const secondSubscription = addPendingLinkResultListener(second);
      await flushPromises();

      expect(pendingListenerCount()).toBe(1);

      consumeMock.mockResolvedValueOnce(pendingSuccess);
      (NativePlaidModule as any).__triggerEvent("PlaidLink.onPendingResult");
      await flushPromises();

      expect(first).toHaveBeenCalledWith(pendingSuccess);
      expect(second).toHaveBeenCalledWith(pendingSuccess);

      firstSubscription.remove();
      expect(pendingListenerCount()).toBe(1);
      secondSubscription.remove();
      expect(pendingListenerCount()).toBe(0);
    });

    it("keeps a result read while a listener was being replaced", async () => {
      let resolveNativeRead: (result: PendingLinkResult) => void = () => {};
      consumeMock.mockReturnValueOnce(
        new Promise<PendingLinkResult>((resolve) => {
          resolveNativeRead = resolve;
        }),
      );
      const firstMount = jest.fn();
      const secondMount = jest.fn();

      // React StrictMode mounts, unmounts and remounts an effect while the
      // first mount's native read is still in flight.
      addPendingLinkResultListener(firstMount).remove();
      const subscription = addPendingLinkResultListener(secondMount);
      resolveNativeRead(pendingSuccess);
      await flushPromises();

      expect(firstMount).not.toHaveBeenCalled();
      expect(secondMount).toHaveBeenCalledTimes(1);
      expect(secondMount).toHaveBeenCalledWith(pendingSuccess);
      subscription.remove();
    });

    it("keeps a result for getPendingLinkResult when every listener is gone", async () => {
      let resolveNativeRead: (result: PendingLinkResult) => void = () => {};
      consumeMock.mockReturnValueOnce(
        new Promise<PendingLinkResult>((resolve) => {
          resolveNativeRead = resolve;
        }),
      );
      const listener = jest.fn();

      addPendingLinkResultListener(listener).remove();
      resolveNativeRead(pendingSuccess);
      await flushPromises();

      expect(listener).not.toHaveBeenCalled();
      await expect(getPendingLinkResult()).resolves.toEqual(pendingSuccess);
      await expect(getPendingLinkResult()).resolves.toBeNull();
    });

    it("does nothing on iOS", async () => {
      (Platform as any).OS = "ios";
      const listener = jest.fn();

      const subscription = addPendingLinkResultListener(listener);
      await flushPromises();
      subscription.remove();

      expect(NativePlaidModule.addListener).not.toHaveBeenCalled();
      expect(consumeMock).not.toHaveBeenCalled();
      expect(listener).not.toHaveBeenCalled();
    });
  });

  it("leaves session callbacks untouched", async () => {
    const onSuccess = jest.fn();
    const pendingListener = jest.fn();
    const subscription = addPendingLinkResultListener(pendingListener);
    await createPlaidLinkSession({
      token: "token",
      onSuccess,
      onExit: jest.fn(),
      onEvent: jest.fn(),
    });

    (NativePlaidModule as any).__triggerEvent(
      "PlaidLink.onSuccess",
      linkSuccess,
    );
    await flushPromises();

    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(pendingListener).not.toHaveBeenCalled();
    subscription.remove();
  });
});
