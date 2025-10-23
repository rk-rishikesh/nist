"use client"

import type { FinalExecutionOutcome } from "@near-wallet-selector/core"
import { useNearWallet } from "../providers/NearWalletProvider"
import { useVerifiedWalletsStore } from "../stores/useVerifiedWalletsStore"
import type { SignAndSendTransactionsParams } from "../types/interfaces"
import { useSearchParams } from "next/navigation"
import { useCallback } from "react"
export enum ChainType {
  Near = "near",
}

export type State = {
  chainType?: ChainType
  network?: string
  address?: string
  displayAddress?: string
  isVerified: boolean
  isFake: boolean // in most cases, this is used for testing purposes only
}

interface ConnectWalletAction {
  signIn: (params: {
    id: ChainType
    connectorKey?: "injected" | "walletConnect" | "coinbaseWallet"
  }) => Promise<void>
  signOut: (params: { id: ChainType }) => Promise<void>
  sendTransaction: (params: {
    id: ChainType
    tx?: SignAndSendTransactionsParams["transactions"]
  }) => Promise<string | FinalExecutionOutcome[]>
  state: State
}

const defaultState: State = {
  chainType: undefined,
  network: undefined,
  address: undefined,
  displayAddress: undefined,
  isVerified: false,
  isFake: false,
}

export const useConnectWallet = (): ConnectWalletAction => {
  let state: State = defaultState

  // NEAR
  const nearWallet = useNearWallet()
  if (nearWallet.accountId != null) {
    state = {
      address: nearWallet.accountId,
      displayAddress: nearWallet.accountId,
      network: "near:mainnet",
      chainType: ChainType.Near,
      isVerified: false,
      isFake: false,
    }
  }
  // NEAR-only

  // Verification
  state.isVerified = useVerifiedWalletsStore(
    useCallback(
      (store) =>
        state.address != null
          ? store.walletAddresses.includes(state.address)
          : false,
      [state.address]
    )
  )

  const impersonatedUser = useImpersonatedUser()
  if (impersonatedUser) {
    state = impersonatedUser
  }

  // analytics removed

  return {
    async signIn(params: {
      id: ChainType
      connectorKey?: "injected" | "walletConnect" | "coinbaseWallet"
    }): Promise<void> {
      const strategies: Partial<Record<ChainType, () => void | Promise<void>>> =
        {
          [ChainType.Near]: () => nearWallet.connect(),
        }
      const fn = strategies[params.id]
      if (!fn) throw new Error(`Unsupported sign in type: ${params.id}`)
      return fn()
    },

    async signOut(params: { id: ChainType }): Promise<void> {
      try {
        const strategies: Partial<
          Record<ChainType, () => void | Promise<void>>
        > = {
          [ChainType.Near]: () => nearWallet.disconnect(),
        }
        // analytics removed
        const fn = strategies[params.id]
        if (!fn)
          throw new WalletDisconnectError(
            params.id,
            "Unsupported sign out type"
          )
        return fn()
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error)
        const originalError = error instanceof Error ? error : undefined
        throw new WalletDisconnectError(params.id, errorMessage, originalError)
      }
    },

    sendTransaction: async (
      params
    ): Promise<string | FinalExecutionOutcome[]> => {
      const strategies: Partial<
        Record<ChainType, () => Promise<string | FinalExecutionOutcome[]>>
      > = {
        [ChainType.Near]: async () => {
          if (!nearWallet.accountId) {
            throw new Error("NEAR wallet not connected")
          }
          return await nearWallet.signAndSendTransactions({
            transactions:
              params.tx as SignAndSendTransactionsParams["transactions"],
          })
        },
      }
      const fn = strategies[params.id]
      if (!fn) throw new Error(`Unsupported transaction chain: ${params.id}`)
      const result = await fn()
      if (result === undefined) {
        throw new Error(`Transaction failed for ${params.id}`)
      }
      return result
    },

    state,
  }
}

function useImpersonatedUser() {
  const searchParams = useSearchParams()
  const user = searchParams.get("user")
  if (user == null) return null
  const index = user.indexOf(":")
  return {
    chainType: user.slice(0, index) as ChainType,
    address: user.slice(index + 1),
    isVerified: true,
    isFake: true,
  }
}

class WalletDisconnectError {
  chainType: ChainType
  originalError?: Error
  message: string
  name: string

  constructor(chainType: ChainType, message: string, originalError?: Error) {
    this.chainType = chainType
    this.originalError = originalError
    this.message = `Wallet sign out error - Chain type: ${chainType}, Message: ${message}`
    this.name = "WalletDisconnectError"
  }
}