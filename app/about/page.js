import SocialLinks from "@/components/SocialLinks";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="font-mono text-xl uppercase tracking-[0.3em] text-gold">
        About
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-paper">
        Our mission
      </h1>

      <div className="mt-8 space-y-5 text-paper-dim">
        <p>
          The Ronaldo Archive is a fan-made project built to log Cristiano
          Ronaldo&apos;s career match by match. It is a place where fans can
          explore every appearance, goal, assist, and trophy, filterable and
          visualized in one place. The goal is to provide a comprehensive,
          accurate, and accessible record of Ronaldo&apos;s career for fans,
          researchers, and enthusiasts alike.
        </p>

        <p>
          This site is{" "}
          <span className="text-paper">
            not affiliated with, endorsed by, or connected to
          </span>{" "}
          Cristiano Ronaldo, any club, league, or federation he has played for,
          but rather an independent fan project. No copyright is claimed over
          any underlying match footage, competition names, or club and
          federation marks referenced here; they remain the property of their
          respective owners.
        </p>

        <p>
          If you spot an error, have footage for a match, or have a correction
          to suggest, please get in touch:
        </p>

        <p>
          <a
            href="mailto:ronaldogoatsfc@gmail.com"
            className="font-mono text-gold underline underline-offset-2 hover:text-gold-bright"
          >
            ronaldogoatsfc@gmail.com
          </a>
        </p>

        <h2 className="pt-8 font-display text-3xl font-semibold text-paper">
          Methodology &amp; Sources
        </h2>

        <p>
          The Ronaldo Archive is an independently researched and maintained
          project. All match records and statistical information are entered
          and maintained by hand rather than automatically imported from a
          live data feed.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Match data
        </h3>

        <p>
          Match information, including fixtures, dates, results, and match
          records, is primarily collected from{" "}
          <span className="text-paper">Messi vs Ronaldo</span>, which provides
          information in batches covering Cristiano Ronaldo&apos;s career.
          Detailed match statistics are primarily sourced from{" "}
          <span className="text-paper">WhoScored</span>,{" "}
          <span className="text-paper">FotMob</span>, and{" "}
          <span className="text-paper">SofaScore</span>. When conflicting
          information is identified, these sources are cross-referenced with
          Messi vs Ronaldo and, where possible, other available records.
        </p>

        <p>
          Some statistical discrepancies may result from incorrect data
          entries. Others may occur because certain statistics are included
          in a provider&apos;s summary totals but are not displayed in the
          expanded details of an individual match. As a result, figures shown
          in individual match logs may occasionally differ from aggregated
          statistics.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Goals and assists
        </h3>

        <p>
          The archive is a secondary reference that relays and organizes
          statistical information from external providers; it is not the
          original source of the underlying statistics. The primary statistical
          figures displayed throughout the site follow{" "}
          <span className="text-paper">Opta</span>&apos;s data wherever
          available. Opta is used as the common reference point to keep totals
          and match-level figures consistent across the archive, rather than
          mixing different providers&apos; statistical counts.
        </p>

        <p>
          Other information that falls outside Opta&apos;s classifications is
          identified separately as secondary information. For example,
          non-Opta assists may be documented in match details for context, but
          they are not included in the archive&apos;s Opta-based assist totals.
          These additional events are kept distinct so that readers can see
          the broader context without changing the standardized statistical
          totals.
        </p>

        <p>
          Different statistical providers use different criteria for awarding
          assists. For example, some providers may include events such as
          penalties won or deflected passes that lead to goals, while Opta
          applies its own criteria. Because of these differences, assist
          totals can vary depending on the statistical provider and definition
          being used.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Unofficial detailed match statistics
        </h3>

        <p>
          For selected historical matches where official detailed statistics
          are unavailable, the archive manually records selected events by
          reviewing available match footage. These figures are unofficial
          and are kept separate from provider-sourced statistics. The
          following definitions explain how these manually recorded figures
          are counted:
        </p>

        <ul className="list-disc space-y-2 pl-6">
          <li>
            <span className="text-paper">Dribbles:</span> An attempt to beat
            an opponent while in possession of the ball. A dribble is
            successful when the player gets past the defender and retains
            possession. It is unsuccessful when the defender stops the
            attempt or the player loses control of the ball.
          </li>
          <li>
            <span className="text-paper">Key passes:</span> The final pass
            that directly leads to a teammate taking a shot that does not
            result in a goal. If the teammate scores, the pass is recorded
            as an assist rather than a key pass.
          </li>
          <li>
            <span className="text-paper">Big chances created:</span> A pass
            that creates a clear scoring opportunity, such as a one-on-one
            with the goalkeeper or a close-range chance with relatively
            little pressure. This statistic can overlap with key passes and
            assists. If the teammate takes a shot but does not score, the
            pass can count as both a key pass and a big chance created. If
            the teammate scores, it counts as an assist and a big chance
            created, not a key pass.
          </li>
          <li>
            <span className="text-paper">Shots:</span> Attempts to score,
            including goals, shots saved by the goalkeeper, blocked shots,
            off-target attempts, and attempts that hit the woodwork.
          </li>
          <li>
            <span className="text-paper">Shots on target:</span> Attempts
            that result in a goal or would have entered the goal but are
            saved by the goalkeeper or stopped by a last-line defender.
            Shots that hit the woodwork without going in, ordinary blocked
            shots, and off-target attempts are not counted as shots on
            target.
          </li>
        </ul>

        <p>
          These figures are based on event classifications from statistical
          providers, not estimates made by the archive. Definitions and
          coverage can vary between providers, especially for historical
          matches, so the figures shown may differ across sources.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Historical data and statistical availability
        </h3>

        <p>
          Detailed match statistics are not available for every match in
          Cristiano Ronaldo&apos;s career. In particular, many matches from
          the 2000s have limited or unavailable statistical information.
          Rather than estimating or filling in unavailable figures, these
          fields are left blank until reliable information can be verified
          and added. Historical statistics may be added as they become
          available through providers such as SofaScore, FotMob, and
          WhoScored.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Data maintenance and corrections
        </h3>

        <p>
          The archive is maintained manually. Match records, statistical
          information, and historical details are reviewed and updated as
          additional information becomes available. Because the project
          relies on information from multiple statistical providers, some
          discrepancies may remain. Corrections and additional data are
          incorporated as they are identified and verified.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Match footage
        </h3>

        <p>
          Match footage and match compilations are sourced from{" "}
          <span className="text-paper">Footballia</span> and {" "}
          <span className="text-paper">YouTube</span> when available.
          Footage availability varies by match, particularly for older games,
          so not every match in the archive has a corresponding video.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Trophies and honors
        </h3>

        <p>
          Trophy information is researched using{" "}
          <span className="text-paper">Transfermarkt</span> and {" "}
          <span className="text-paper">Wikipedia</span>.
          Individual honors and awards are primarily researched using
          Wikipedia and {" "}
          <span className="text-paper">Messi vs Ronaldo</span>.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          How the statistics are calculated
        </h3>

        <p>
          The archive&apos;s visualizations and summary statistics are
          calculated from the match data contained within The Ronaldo Archive.
          This includes statistics such as:
        </p>

        <ul className="list-disc space-y-2 pl-6">
          <li>Goals and assists by season</li>
          <li>Goals by competition, club, opponent, venue, and month</li>
          <li>Goals per 90 minutes</li>
          <li>Win percentage</li>
          <li>Match rating distributions</li>
          <li>Appearances and goal contributions by club</li>
          <li>Career totals and per-match averages</li>
        </ul>

        <p>
          These calculations are generated from the archive&apos;s underlying
          match records rather than manually entered summary figures.
        </p>

        <h3 className="pt-2 font-display text-xl font-semibold text-paper">
          Data limitations
        </h3>

        <p>
          The archive is an independent fan project and is not an official
          source of Cristiano Ronaldo&apos;s career statistics. Detailed
          historical records are incomplete for some matches, and statistics
          such as assists, ratings, and advanced metrics may differ between
          providers. Some matches may therefore have fewer available
          statistics than others. Unavailable figures are left blank rather
          than estimated.
        </p>

        <p>
          The database is maintained by hand. Corrections and additional
          information may be added as reliable sources become available.
        </p>

        <p>
          Follow along or drop a suggestion on social media:
        </p>
        <SocialLinks />
      </div>
    </div>
  );
}