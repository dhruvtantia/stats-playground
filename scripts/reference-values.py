"""Regenerate the reference values in PROJECT.md section 4.

Independent of the site code: uses scipy only. Not run by `npm run check`.
Run by hand in a virtual environment:

    python3 -m venv .venv-ref && .venv-ref/bin/pip install scipy==1.18.1
    .venv-ref/bin/python scripts/reference-values.py

Every printed number is rounded to 9 decimals, as in PROJECT.md section 4.
"""
from itertools import combinations, product
from math import comb, e, exp, sqrt

from scipy import stats
from scipy.special import gammaln


def r9(x):
    return f"{x:.9f}"


def section(title):
    print(f"\n## {title}")


section("4.1.2 descriptive: [2, 4, 4, 4, 5, 5, 7, 9]")
data = [2, 4, 4, 4, 5, 5, 7, 9]
m = sum(data) / len(data)
ss = sum((x - m) ** 2 for x in data)
print("mean", r9(m), "var0", r9(ss / 8), "sd0", r9(sqrt(ss / 8)), "var1", r9(ss / 7), "sd1", r9(sqrt(ss / 7)))

section("4.1.3 normal CDF")
for x in (0, 1, 1.96, -1.96, 3):
    print(f"Phi({x})", r9(stats.norm.cdf(x)))

section("4.1.3 two-sided z critical values")
for level in (0.80, 0.90, 0.95, 0.99):
    print(level, r9(stats.norm.ppf((1 + level) / 2)))

section("4.1.3 two-sided t critical values (90%, 95%, 99%)")
for df in (1, 2, 4, 9, 14, 19, 24, 29, 49, 99, 999):
    print(df, *(r9(stats.t.ppf((1 + level) / 2, df)) for level in (0.90, 0.95, 0.99)))

section("4.1.3 t CDF")
print("tCdf(0,5)", r9(stats.t.cdf(0, 5)), "tCdf(1,1)", r9(stats.t.cdf(1, 1)), "tCdf(2,5)", r9(stats.t.cdf(2, 5)))
print("tCdf(-2.262157163,9)", r9(stats.t.cdf(-2.262157163, 9)))

section("4.1.4 FPC factors")
for N, n in ((100, 25), (1000, 100), (50, 25), (20, 19)):
    print(N, n, r9(sqrt((N - n) / (N - 1))), r9(sqrt(1 - n / N)))

section("4.1.5 exact enumeration")


def enumerate_case(pop, n, replace):
    samples = list(product(pop, repeat=n)) if replace else list(combinations(pop, n))
    means = [sum(s) / n for s in samples]
    mm = sum(means) / len(means)
    var_means = sum((x - mm) ** 2 for x in means) / len(means)
    s2 = [sum((x - sum(s) / n) ** 2 for x in s) / (n - 1) for s in samples]
    return len(samples), mm, var_means, sum(s2) / len(s2)


for pop, n in ((range(1, 6), 2), (range(1, 11), 4)):
    for replace in (False, True):
        count, mm, vm, es2 = enumerate_case(list(pop), n, replace)
        print(f"pop 1..{max(pop)} n={n} replace={replace}: samples {count} mean {r9(mm)} var {r9(vm)} sd {r9(sqrt(vm))} E[s2] {r9(es2)}")
assert comb(10, 4) == 210

section("4.2.3 worked examples: xbar 100, s = sigma = 15, n 25")
z95, z99 = stats.norm.ppf(0.975), stats.norm.ppf(0.995)
t95, t99 = stats.t.ppf(0.975, 24), stats.t.ppf(0.995, 24)
se = 15 / sqrt(25)
rows = {
    "t 95%": t95 * se,
    "z 95%": z95 * se,
    "t 99%": t99 * se,
    "z 99%": z99 * se,
    "t 95% N=100 FPC s-form": t95 * se * sqrt(1 - 25 / 100),
    "z 95% N=100 FPC sigma-form": z95 * se * sqrt(75 / 99),
}
for label, hw in rows.items():
    print(label, "half-width", r9(hw), "interval", r9(100 - hw), r9(100 + hw))

section("4.2.4 coverage of z with s: 2 tCdf(z, n - 1) - 1, z = z(0.975)")
for n in (2, 3, 5, 10, 20, 30, 50):
    print(n, r9(2 * stats.t.cdf(z95, n - 1) - 1))

section("4.2.4 FPC off, sigma known, normal approximation")
for N, n in ((100, 25), (100, 50), (100, 90), (1000, 100)):
    print(N, n, r9(2 * stats.norm.cdf(z95 / sqrt((N - n) / (N - 1))) - 1))

section("4.2.4 widths, sigma = 1, 95%")
for n in (5, 10, 20, 30):
    c4 = sqrt(2 / (n - 1)) * exp(gammaln(n / 2) - gammaln((n - 1) / 2))
    print(n, "z width", r9(2 * z95 / sqrt(n)), "expected t width", r9(2 * stats.t.ppf(0.975, n - 1) * c4 / sqrt(n)))

section("4.2.6 new sample mean inside a 95% z interval")
print(r9(2 * stats.norm.cdf(z95 / sqrt(2)) - 1))

section("4.3.2 source moments")
print("uniform", r9(0.5), r9(1 / 12), r9(sqrt(1 / 12)), 0, -1.2)
print("exponential", 1, 1, 1, 2, 6)
p = 0.1
print("bernoulli", r9(p), r9(p * (1 - p)), r9(sqrt(p * (1 - p))), r9((1 - 2 * p) / sqrt(p * (1 - p))), r9((1 - 6 * p * (1 - p)) / (p * (1 - p))))
print("lognormal", r9(exp(0.5)), r9((e - 1) * e), r9(sqrt((e - 1) * e)), r9((e + 2) * sqrt(e - 1)), r9(e**4 + 2 * e**3 + 3 * e**2 - 6))

section("4.3.4 exponential(1) sample mean = Gamma(n, scale 1/n)")
for n in (2, 5, 30):
    g = stats.gamma(a=n, scale=1 / n)
    print(n, r9(g.cdf(1)), r9(g.cdf(1.5)), r9(stats.norm.cdf(0.5 * sqrt(n))), r9(g.ppf(0.025)), r9(g.ppf(0.975)))
