const toObject = (s) =>
  s.split(/\s+/).filter(Boolean).reduce((ret, cur) => ((ret[cur] = ""), ret), {});

globalThis.attrsWhen = function (cond, active, alternative = "") {
  const active_attrs = cond ? active : alternative;
  return toObject(active_attrs);
};

globalThis.attrsBy = function (key, variants) {
  return toObject(variants[key] || variants.default || "");
};
