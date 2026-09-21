/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Teammembercount2Inputs */

const en_teammembercount2 = /** @type {(inputs: Teammembercount2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} member`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} members`);
	return /** @type {LocalizedString} */ ("teamMemberCount");
};

const pt_teammembercount2 = /** @type {(inputs: Teammembercount2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} membro`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} membros`);
	return /** @type {LocalizedString} */ ("teamMemberCount");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} member" |
* | "other" | "{count} members" |
*
* @param {Teammembercount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teammembercount2 = /** @type {((inputs: Teammembercount2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teammembercount2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teammembercount2(inputs)
	return en_teammembercount2(inputs)
});
export { teammembercount2 as "teamMemberCount" }