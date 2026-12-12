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
	typescript: {
		ignoreBuildErrors: true,
	},
	allowedDevOrigins: ["*.theopenbuilder.com"],
};

export default nextConfig;
