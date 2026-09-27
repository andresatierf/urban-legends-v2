/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Lifecycle_Pendingentries1Inputs */

const en_lifecycle_pendingentries1 = /** @type {(inputs: Lifecycle_Pendingentries1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} pending entry`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pending entries`);
	return /** @type {LocalizedString} */ ("lifecycle.pendingEntries");
};

const pt_lifecycle_pendingentries1 = /** @type {(inputs: Lifecycle_Pendingentries1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} registo pendente`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} registos pendentes`);
	return /** @type {LocalizedString} */ ("lifecycle.pendingEntries");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} pending entry" |
* | "other" | "{count} pending entries" |
*
* @param {Lifecycle_Pendingentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_pendingentries1 = /** @type {((inputs: Lifecycle_Pendingentries1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Pendingentries1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_pendingentries1(inputs)
	return en_lifecycle_pendingentries1(inputs)
});
export { lifecycle_pendingentries1 as "lifecycle.pendingEntries" }