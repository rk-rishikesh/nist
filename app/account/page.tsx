"use client";
import { useConnectWallet, ChainType } from "../hooks/useConnectWallet";
import Image from "next/image";

export default function AccountPage() {
  const { state, signIn, signOut } = useConnectWallet();
  const address = state.isVerified ? state.address : null;
  const isConnected = Boolean(state.address);
  
  const onToggleWallet = async () => {
    if (isConnected && state.chainType) {
      await signOut({ id: state.chainType });
      return;
    }
    await signIn({ id: ChainType.Near });
  };
  
  return (
      <div className="min-h-screen p-2 sm:p-4 space-y-4 sm:space-y-8 w-full">
        <div className="max-w-sm sm:max-w-xl mx-auto p-2 sm:p-4">
          <div className="w-full">
            {/* Main Account Card */}
            <div className="product-card w-full rounded-2xl sm:rounded-4xl shadow-xl overflow-hidden relative cursor-pointer snap-start shrink-0 py-4 sm:py-8 px-3 sm:px-6 bg-white flex flex-col items-center justify-center gap-2 sm:gap-3 transition-all duration-300 group">
             
              {/* Account Title */}
              <div className="para uppercase text-center leading-none z-40">
                <p className="text-black font-semibold text-xs font-serif"></p>
                <p className="font-bold text-lg sm:text-xl tracking-wider text-gray-11">{address ? (address.length > 15 ? `${address.slice(0, 8)}...${address.slice(-4)}` : address) : "Not connected"}</p>
              </div>
              {/* Account Info */}
              <div className="btm-_container z-40 flex flex-col justify-between items-center gap-2 sm:gap-4 w-full">
                <button
                  onClick={onToggleWallet}
                  className="rounded-full px-5 py-2 text-sm font-medium bg-black text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 transition-colors"
                >
                  {isConnected ? "Disconnect Wallet" : "Connect NEAR Wallet"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}