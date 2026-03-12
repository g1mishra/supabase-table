"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Database, Globe, Loader2 } from "lucide-react";

interface Project {
    id: string;
    name: string;
    region: string;
    url: string;
    anon_key: string;
    service_role_key: string;
}

export default function ProjectsPage() {
    const router = useRouter();
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const res = await fetch("/api/projects");
                if (res.status === 401) {
                    router.push("/");
                    return;
                }
                if (!res.ok) throw new Error("Failed to load projects");

                const data = await res.json();
                setProjects(data.projects || []);
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "An error occurred");
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, [router]);

    const handleSelectProject = (project: Project) => {
        // Store only the project's URL and name in sessionStorage
        // The API now retrieves the service_role_key on the server-side using the OAuth session
        sessionStorage.setItem("supabaseUrl", project.url);
        sessionStorage.setItem("projectName", project.name);
        router.push("/dashboard");
    };

    return (
        <div className="flex min-h-screen bg-base">
            <div className="flex-1 flex flex-col p-8 max-w-3xl mx-auto w-full">
                {/* Header */}
                <div className="flex items-center gap-3 mb-10">
                    <div className="bg-primary/10 p-3 rounded-xl">
                        <Database className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">Your Projects</h1>
                        <p className="text-sm text-text-secondary">Select a project to browse its tables</p>
                    </div>
                    <a
                        href="/api/auth/logout"
                        className="ml-auto text-sm text-text-secondary hover:text-danger transition-colors"
                    >
                        Disconnect
                    </a>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="flex items-center justify-center flex-1">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : error ? (
                    <div className="p-4 rounded-lg bg-danger/10 border border-danger/20 text-danger">
                        <p className="font-medium">Error loading projects</p>
                        <p className="text-sm mt-1">{error}</p>
                    </div>
                ) : projects.length === 0 ? (
                    <div className="text-center text-text-secondary mt-12">
                        <Database className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <p className="text-lg font-medium text-white">No projects found</p>
                        <p className="text-sm mt-2">Create a project in your Supabase dashboard first.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {projects.map((project) => (
                            <button
                                key={project.id}
                                onClick={() => handleSelectProject(project)}
                                className="group glass rounded-xl p-5 text-left hover:border-primary/50 hover:bg-surface-hover transition-all duration-200 active:scale-[0.99]"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="text-white font-semibold text-lg group-hover:text-primary transition-colors">
                                            {project.name}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1 text-text-secondary text-sm">
                                            <Globe className="w-3.5 h-3.5" />
                                            <span>{project.region}</span>
                                            <span className="text-border">•</span>
                                            <span className="font-mono text-xs truncate max-w-sm">{project.url}</span>
                                        </div>
                                    </div>
                                    <span className="text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity mt-1">
                                        Open →
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
