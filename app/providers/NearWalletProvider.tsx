"use client";

import type { NearConnector } from "@hot-labs/near-connect";
import type {
  SignMessageParams,
  SignedMessage,
} from "@near-wallet-selector/core/src/lib/wallet/wallet.types";
import type { FinalExecutionOutcome } from "@near-wallet-selector/core";
import type { SignAndSendTransactionsParams } from "../types/interfaces";
import {
  type FC,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface NearWalletContextValue {
  connector: NearConnector | null;
  accountId: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signMessage: (message: SignMessageParams) => Promise<{
    signatureData: SignedMessage;
    signedData: SignMessageParams;
  }>;
  signAndSendTransactions: (
    params: SignAndSendTransactionsParams
  ) => Promise<FinalExecutionOutcome[]>;
}

export const NearWalletContext = createContext<NearWalletContextValue | null>(
  null
);

export const NearWalletProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [connector, setConnector] = useState<NearConnector | null>(null);
  const [accountId, setAccountId] = useState<string | null>(null);

  const init = useCallback(async () => {
    const { NearConnector } = await import("@hot-labs/near-connect");
    const connector = new NearConnector({
      network: "mainnet",
      walletConnect: {
        projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID!,
        metadata: {
          name: "NEAR Intents",
          description: "NEAR Intents",
          url: "https://near-intents.org/",
          icons: [
            "https://near-intents.org/favicons/near-intents/favicon-32x32.png",
          ],
        },
      },
    });

    setConnector(connector);
  }, []);

  const checkExistingWallet = useCallback(async () => {
    if (!connector) return;
    try {
      const wallet = await connector.wallet();
      const accountId = await wallet.getAccounts();
      const address = accountId[0].accountId;
      if (address) {
        setAccountId(address as string);
      }
    } catch {} // No existing wallet connection found
  }, [connector]);

  useEffect(() => {
    init().catch((err) => {
      console.error(err);
      alert("Failed to initialize NEAR wallet");
    });
  }, [init]);

  useEffect(() => {
    if (connector) {
      checkExistingWallet();
    }
  }, [connector, checkExistingWallet]);

  useEffect(() => {
    if (!connector) return;
    const onSignOut = () => setAccountId(null);
    const onSignIn = (t: { accounts: { accountId: string }[] }) =>
      setAccountId(t.accounts?.[0]?.accountId ?? null);
    connector.on("wallet:signOut", onSignOut);
    connector.on("wallet:signIn", onSignIn);
    return () => {
      connector.off("wallet:signOut", onSignOut);
      connector.off("wallet:signIn", onSignIn);
    };
  }, [connector]);

  const connect = useCallback(async () => {
    if (!connector) return;
    await connector.connect();
  }, [connector]);

  const disconnect = useCallback(async () => {
    if (!connector) return;
    await connector.disconnect();
  }, [connector]);

  const signMessage = useCallback(
    async (message: SignMessageParams) => {
      if (!connector) {
        throw new Error("Connector not initialized");
      }
      const wallet = await connector.wallet();
      const signatureData = await wallet.signMessage(message);

      return {
        signatureData,
        signedData: message,
      };
    },
    [connector]
  );

  const signAndSendTransactions = useCallback(
    async (params: SignAndSendTransactionsParams) => {
      if (!connector) {
        throw new Error("Connector not initialized");
      }
      const wallet = await connector.wallet();
      return await wallet.signAndSendTransactions(params);
    },
    [connector]
  );

  const value = useMemo<NearWalletContextValue>(() => {
    return {
      connector,
      accountId,
      connect,
      disconnect,
      signMessage,
      signAndSendTransactions,
    };
  }, [
    connector,
    accountId,
    connect,
    disconnect,
    signMessage,
    signAndSendTransactions,
  ]);

  return (
    <NearWalletContext.Provider value={value}>
      {children}
    </NearWalletContext.Provider>
  );
};

export function useNearWallet() {
  const ctx = useContext(NearWalletContext);
  if (!ctx) {
    throw new Error("useNearWallet must be used within a NearWalletProvider");
  }
  return ctx;
}