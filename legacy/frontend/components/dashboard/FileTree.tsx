import React from "react";
import { Folder, File, ChevronRight, ChevronDown } from "lucide-react";

interface FileTreeProps {
    files: Record<string, string>;
    onFileSelect?: (path: string) => void;
    activeFile?: string;
}

export default function FileTree({ files, onFileSelect, activeFile }: FileTreeProps) {
    const [expandedFolders, setExpandedFolders] = React.useState<Set<string>>(new Set(["app"]));

    const tree = React.useMemo(() => {
        const root: any = {};
        Object.keys(files).forEach((path) => {
            const parts = path.split("/");
            let current = root;
            parts.forEach((part, i) => {
                if (i === parts.length - 1) {
                    current[part] = { type: "file", path };
                } else {
                    if (!current[part]) current[part] = { type: "folder", children: {} };
                    current = current[part].children;
                }
            });
        });
        return root;
    }, [files]);

    const toggleFolder = (folder: string) => {
        const next = new Set(expandedFolders);
        if (next.has(folder)) next.delete(folder);
        else next.add(folder);
        setExpandedFolders(next);
    };

    const renderTree = (node: any, name: string, depth: number = 0) => {
        const isFolder = node.type === "folder";
        const path = name; // simplified for demo
        const isExpanded = expandedFolders.has(name);

        if (isFolder) {
            return (
                <div key={name} className="select-none">
                    <div
                        onClick={() => toggleFolder(name)}
                        className="flex items-center gap-2 py-1 px-2 hover:bg-white/5 rounded cursor-pointer transition-colors group"
                        style={{ paddingLeft: `${depth * 12 + 8}px` }}
                    >
                        {isExpanded ? (
                            <ChevronDown className="size-3.5 text-slate-500" />
                        ) : (
                            <ChevronRight className="size-3.5 text-slate-500" />
                        )
                        }
                        <Folder className="size-4 text-amber-500/70" />
                        <span className="text-sm font-medium text-slate-300 group-hover:text-white">{name}</span>
                    </div>
                    {isExpanded && (
                        <div>
                            {Object.entries(node.children).map(([childName, childNode]) =>
                                renderTree(childNode, childName, depth + 1)
                            )}
                        </div>
                    )}
                </div>
            );
        }

        const isActive = activeFile === node.path;

        return (
            <div
                key={node.path}
                onClick={() => onFileSelect?.(node.path)}
                className={`flex items-center gap-2 py-1 px-2 hover:bg-white/5 rounded cursor-pointer transition-colors group ${isActive ? 'bg-amber-500/10 border-r-2 border-amber-500' : ''}`}
                style={{ paddingLeft: `${depth * 12 + 8}px` }}
            >
                <div className="size-3.5" />
                <File className={`size-4 ${isActive ? 'text-amber-500' : 'text-slate-500 group-hover:text-slate-300'}`} />
                <span className={`text-sm ${isActive ? 'text-amber-400 font-bold' : 'text-slate-400 group-hover:text-slate-200'} font-mono`}>
                    {name}
                </span>
            </div>
        );
    };

    return (
        <div className="flex flex-col h-full bg-[#030303]/40 backdrop-blur-2xl border border-white/5 rounded-xl overflow-hidden inner-glow">
            <div className="p-3 border-bottom border-white/5 flex items-center justify-between bg-black/20">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">File Explorer</span>
                <span className="text-[9px] font-mono text-slate-600">Enterprise Shell v1.0</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 scrollbar-hide py-4">
                {Object.entries(tree).map(([name, node]) => renderTree(node, name))}
            </div>
        </div>
    );
}
