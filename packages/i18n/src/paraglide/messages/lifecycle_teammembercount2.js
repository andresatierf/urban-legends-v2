/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown>, name: NonNullable<unknown> }} Lifecycle_Teammembercount2Inputs */

const en_lifecycle_teammembercount2 = /** @type {(inputs: Lifecycle_Teammembercount2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.name} (${i?.count} member)`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.name} (${i?.count} members)`);
	return /** @type {LocalizedString} */ ("lifecycle.teamMemberCount");
};

const pt_lifecycle_teammembercount2 = /** @type {(inputs: Lifecycle_Teammembercount2Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.name} (${i?.count} membro)`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.name} (${i?.count} membros)`);
	return /** @type {LocalizedString} */ ("lifecycle.teamMemberCount");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{name} ({count} member)" |
* | "other" | "{name} ({count} members)" |
*
* @param {Lifecycle_Teammembercount2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_teammembercount2 = /** @type {((inputs: Lifecycle_Teammembercount2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Teammembercount2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_teammembercount2(inputs)
	return en_lifecycle_teammembercount2(inputs)
});
export { lifecycle_teammembercount2 as "lifecycle.teamMemberCount" }