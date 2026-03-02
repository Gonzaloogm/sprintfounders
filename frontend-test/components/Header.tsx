export default function Header() {
    return (
        <header className="flex items-center justify-between whitespace-nowrap border-b border-solid border-border-dark bg-surface-dark px-6 py-3 shrink-0 z-20">
            <div className="flex items-center gap-8">
                {/* Logo + Project Name */}
                <div className="flex items-center gap-3 text-white">
                    <div className="size-8 flex items-center justify-center rounded bg-gradient-to-br from-primary to-accent-purple">
                        <span className="material-symbols-outlined text-white text-[20px]">
                            rocket_launch
                        </span>
                    </div>
                    <h2 className="text-white text-lg font-bold leading-tight tracking-[-0.015em]">
                        SprintFounders{" "}
                        <span className="text-slate-500 mx-2">|</span>{" "}
                        <span className="text-accent-cyan">Project: SkyNet</span>
                    </h2>
                </div>

                {/* Navigation */}
                <nav className="hidden lg:flex items-center gap-1 bg-background-dark/50 p-1 rounded-lg border border-border-dark">
                    <a
                        className="text-slate-400 hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                        href="#"
                    >
                        Dashboard
                    </a>
                    <a
                        className="text-white bg-primary/20 px-3 py-1.5 rounded-md text-sm font-medium shadow-[0_0_10px_rgba(19,91,236,0.2)] border border-primary/30"
                        href="#"
                    >
                        War Room
                    </a>
                    <a
                        className="text-slate-400 hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                        href="#"
                    >
                        Archives
                    </a>
                    <a
                        className="text-slate-400 hover:text-white hover:bg-white/5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                        href="#"
                    >
                        Settings
                    </a>
                </nav>
            </div>

            {/* Right Section */}
            <div className="flex flex-1 justify-end gap-6 items-center">
                {/* Search */}
                <label className="hidden md:flex flex-col min-w-40 !h-9 max-w-64 group">
                    <div className="flex w-full flex-1 items-stretch rounded-lg h-full border border-border-dark bg-background-dark group-focus-within:border-primary/50 transition-colors">
                        <div className="text-slate-500 flex border-none items-center justify-center pl-3 rounded-l-lg border-r-0">
                            <span className="material-symbols-outlined text-[20px]">
                                search
                            </span>
                        </div>
                        <input
                            className="flex w-full min-w-0 flex-1 resize-none overflow-hidden rounded-lg text-white focus:outline-0 focus:ring-0 border-none bg-transparent focus:border-none h-full placeholder:text-slate-600 px-3 rounded-l-none border-l-0 pl-2 text-sm font-normal leading-normal"
                            placeholder="Search knowledge base..."
                        />
                    </div>
                </label>

                {/* New Sprint Button */}
                <button className="hidden sm:flex items-center justify-center gap-2 rounded-lg h-9 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-bold shadow-[0_0_15px_rgba(19,91,236,0.4)] transition-all">
                    <span className="material-symbols-outlined text-[18px]">add</span>
                    <span className="truncate">New Sprint</span>
                </button>

                {/* User Avatar */}
                <div
                    className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-9 ring-2 ring-border-dark"
                    style={{
                        backgroundImage:
                            'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCKQ8-5vq2gchB0KB_rNTqsShb6wJ32Sg7KE95Z-55M32bYPU5Mr08BAPLlSOT7nl4tyI3UD3yJmGO9YVOdbVkFEigUou_EcIvJnh-W2bT_rTlOQfgzaUAPdo2ViVLibNMj33Z8Xa2vn4LXy3hMW2NbCK_npsY-LNmPfcMU-iGTgWuHEW2QN144Cc8TBqPY_9bXxPQ52MgCAQsRn0dgodjegLTc5zKZUiVNTTkX0DAqzmP_XZVlmQUofvi9uujZXHn_OcvqJNZwgDY")',
                    }}
                />
            </div>
        </header>
    );
}
