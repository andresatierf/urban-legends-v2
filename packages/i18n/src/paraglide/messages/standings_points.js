/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Standings_PointsInputs */

const en_standings_points = /** @type {(inputs: Standings_PointsInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	const countText = registry.number("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${countText} point`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${countText} points`);
	return /** @type {LocalizedString} */ ("standings.points");
};

const pt_standings_points = /** @type {(inputs: Standings_PointsInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	const countText = registry.number("pt", i?.count, {});
	if ((i?.count === 1 || i?.count === "1")) return /** @type {LocalizedString} */ (`${countText} ponto`);
	return /** @type {LocalizedString} */ (`${countText} pontos`)
	
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{countText} point" |
* | "other" | "{countText} points" |
*
* @param {Standings_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const standings_points = /** @type {((inputs: Standings_PointsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Standings_PointsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_standings_points(inputs)
	return en_standings_points(inputs)
});
export { standings_points as "standings.points" }