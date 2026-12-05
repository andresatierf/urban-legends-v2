/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Managemissions_Points1Inputs */

const en_managemissions_points1 = /** @type {(inputs: Managemissions_Points1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} point`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} points`);
	return /** @type {LocalizedString} */ ("manageMissions.points");
};

const pt_managemissions_points1 = /** @type {(inputs: Managemissions_Points1Inputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} ponto`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pontos`);
	return /** @type {LocalizedString} */ ("manageMissions.points");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} point" |
* | "other" | "{count} points" |
*
* @param {Managemissions_Points1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_points1 = /** @type {((inputs: Managemissions_Points1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Points1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_points1(inputs)
	return en_managemissions_points1(inputs)
});
export { managemissions_points1 as "manageMissions.points" }