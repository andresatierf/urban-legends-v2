/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Standings_Leadtiedwithmany3Inputs */

const en_standings_leadtiedwithmany3 = /** @type {(inputs: Standings_Leadtiedwithmany3Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (` (tied with ${i?.count} other team)`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (` (tied with ${i?.count} other teams)`);
	return /** @type {LocalizedString} */ ("standings.leadTiedWithMany");
};

const pt_standings_leadtiedwithmany3 = /** @type {(inputs: Standings_Leadtiedwithmany3Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (` (empatada com ${i?.count} outra equipa)`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (` (empatada com ${i?.count} outras equipas)`);
	return /** @type {LocalizedString} */ ("standings.leadTiedWithMany");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "(tied with {count} other team)" |
* | "other" | "(tied with {count} other teams)" |
*
* @param {Standings_Leadtiedwithmany3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_leadtiedwithmany3 = /** @type {((inputs: Standings_Leadtiedwithmany3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_Leadtiedwithmany3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_leadtiedwithmany3(inputs)
	return en_standings_leadtiedwithmany3(inputs)
});
export { standings_leadtiedwithmany3 as "standings.leadTiedWithMany" }