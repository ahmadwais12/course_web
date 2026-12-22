/** @type {import('next').NextConfig} */

const nextConfig = {
	turbopack: {},
	experimental: {
		// Keep navigated pages in the client router cache so revisiting a route
		// paints immediately instead of refetching the whole segment.
		staleTimes: {
			dynamic: 30,
			static: 300,
		},
		// Next 16.4 Turbopack can treat a restored dev-cache HMR event as a
		// restart, which full-reloads the tab in a loop and repaints the splash.
		turbopackFileSystemCacheForDev: false,
	},
	webpack: (config, { dev }) => {
		if (dev) {
			config.watchOptions = {
				poll: 1000,
				aggregateTimeout: 300,
			};
		}
		return config;
	},
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "**",
			},
		],
	},
	allowedDevOrigins: ["*.theopenbuilder.com"],
};

export default nextConfig;
