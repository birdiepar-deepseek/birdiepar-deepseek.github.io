export default {
  worker: {
    name: "precision-analytica-site",
    compatibilityDate: "2026-12-30",
    workersDev: true,
    domains: ["www.precisionanalytica.com", "precisionanalytica.com"],
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
};
