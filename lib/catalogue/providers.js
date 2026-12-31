// Every data source implements the same two things, so the rest of the site never depends on one of them.
// To add a licensed catalogue API later: extend CatalogueProvider in a server-only file, return raw records
// from records(), and pass them through the same mapping and import_catalogue pipeline as a file.
export class CatalogueProvider {
  id = "base";
  label = "Catalogue provider";
  /** @returns {Promise<Array<Record<string,string>>>} raw records with the provider's own field names */
  async records() {
    throw new Error(`${this.label} does not implement records()`);
  }
}

// data the business is allowed to reuse, supplied as a CSV, JSON, XML or XLSX file
export class PublicDataProvider extends CatalogueProvider {
  id = "file";
  label = "Data file";
  constructor(file, parse) {
    super();
    Object.assign(this, { file, parse });
  }
  records() {
    return this.parse(this.file);
  }
}

// US government vehicle list (NHTSA vPIC). Makes, models and years only: it says nothing about which parts fit.
export class NhtsaVehicleProvider extends CatalogueProvider {
  id = "nhtsa";
  label = "NHTSA vPIC";
  constructor(make, year, request = fetch) {
    super();
    Object.assign(this, { make, year, request });
  }
  async records() {
    const url = `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMakeYear/make/${encodeURIComponent(this.make)}/modelyear/${Number(this.year)}/vehicletype/motorcycle?format=json`;
    const response = await this.request(url, { signal: AbortSignal.timeout(15000), cache: "no-store" });
    if (!response.ok) throw new Error(`NHTSA returned ${response.status} for ${this.year}`);
    const { Results = [] } = await response.json();
    return Results.filter((r) => r.Model_Name).map((r) => ({ make: r.Make_Name, model: r.Model_Name, year: this.year, source: this.label }));
  }
}
