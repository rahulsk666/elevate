import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
    const location = useLocation();

    useEffect(() => {
        console.error(
            "404 Error: User attempted to access non-existent route:",
            location.pathname,
        );
    }, [location.pathname]);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
            {/* Decorative background elements */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-accent/50 blur-3xl" />
            </div>

            <div className="relative z-10 text-center">
                {/* Large 404 number */}
                <h1 className="text-[10rem] font-black leading-none tracking-tighter text-primary/10 sm:text-[14rem]">
                    404
                </h1>

                {/* Content overlaid on the number */}
                <div className="-mt-20 space-y-6 sm:-mt-24">
                    <div className="space-y-2">
                        <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            Page not found
                        </h2>
                        <p className="mx-auto max-w-md text-muted-foreground">
                            Sorry, we couldn't find the page you're looking for. Perhaps
                            you've mistyped the URL or the page has been moved.
                        </p>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                        <Link
                            to="/"
                            className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-8 text-sm font-medium text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30"
                        >
                            Go back home
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
