/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "stepswidget-site",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: ["production"].includes(input?.stage),
      home: "aws",
      providers: {
        aws: {
          region: "us-east-1",
        },
      },
    };
  },
  async run() {
    const fs = await import("node:fs");
    const path = await import("node:path");

    // Load env vars from .env.local (if present) so they aren't hardcoded in config.
    const fileEnv: Record<string, string> = {};
    const envPath = path.resolve(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
      for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith("#")) continue;
        const eq = line.indexOf("=");
        if (eq === -1) continue;
        const key = line.slice(0, eq).trim();
        let val = line.slice(eq + 1).trim();
        if (
          (val.startsWith('"') && val.endsWith('"')) ||
          (val.startsWith("'") && val.endsWith("'"))
        ) {
          val = val.slice(1, -1);
        }
        fileEnv[key] = val;
      }
    }

    const pick = (key: string) => process.env[key] ?? fileEnv[key] ?? "";

    const environment: Record<string, string> = {
      NEXT_PUBLIC_SITE_URL: pick("NEXT_PUBLIC_SITE_URL") || "https://stepswidget.app",
    };

    for (const key of [
      "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN",
      "BABYLOVEGROWTH_BLOG_API_KEY",
      "BABYLOVEGROWTH_BLOG_API_URL",
      "POSTARTICLE_WEBHOOK_SECRET",
      "ARTICLES_DYNAMODB_TABLE",
      "INDEXNOW_KEY",
      "INDEXNOW_SUBMIT_SECRET",
    ]) {
      const value = pick(key);
      if (value) environment[key] = value;
    }

    const site = new sst.aws.Nextjs("StepsWidgetSite", {
      openNextVersion: "4.3.1",
      environment,
      // To attach your custom domain later (after validating an ACM cert in us-east-1):
      // domain: {
      //   name: "stepswidget.app",
      //   redirects: ["www.stepswidget.app"],
      //   dns: false,
      //   cert: "arn:aws:acm:us-east-1:<ACCOUNT_ID>:certificate/<CERT_ID>",
      // },
    });

    return {
      url: site.url,
    };
  },
});
