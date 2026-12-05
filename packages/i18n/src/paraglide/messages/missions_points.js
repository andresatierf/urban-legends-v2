/* eslint-disable */
import * as registry from '../registry.js'
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ count: NonNullable<unknown> }} Missions_PointsInputs */

const en_missions_points = /** @type {(inputs: Missions_PointsInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("en", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} point`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} points`);
	return /** @type {LocalizedString} */ ("missions.points");
};

const pt_missions_points = /** @type {(inputs: Missions_PointsInputs) => LocalizedString} */ (i) => {const countPlural = registry.plural("pt", i?.count, {});
	if (countPlural === "one") return /** @type {LocalizedString} */ (`${i?.count} ponto`);
	if (countPlural === "other") return /** @type {LocalizedString} */ (`${i?.count} pontos`);
	return /** @type {LocalizedString} */ ("missions.points");
};

/**
* | countPlural | output |
* | --- | --- |
* | "one" | "{count} point" |
* | "other" | "{count} points" |
*
* @param {Missions_PointsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const missions_points = /** @type {((inputs: Missions_PointsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Missions_PointsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_missions_points(inputs)
	return en_missions_points(inputs)
});
export { missions_points as "missions.points" }