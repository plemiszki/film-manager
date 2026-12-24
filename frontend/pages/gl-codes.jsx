import React from "react";

// GL code → revenue/expense category, for reference when importing Sage data.
// (Was app/views/royalty_reports/codes.html.erb.)
const SECTIONS = [
  {
    header: "Revenue",
    codes: [
      "30100 → Theatrical",
      "30200 → Video",
      "30300 → Club",
      "30350 → Club (club films) / SVOD (non-club films)",
      "30410 → Non-Theatrical",
      "30430 → Non-Theatrical",
      "30440 → Non-Theatrical",
      "30400 → Non-Theatrical (educational rights) / Other Internet (no educational rights)",
      "30415 → Commercial Video",
      "30420 → Commercial Video",
      "30500 → SVOD",
      "30510 → AVOD",
      "30520 → Other Internet",
      "30600 → Television",
      "30700 → TVOD",
      "30800 → Ancillary",
      "30900 → Ancillary",
    ],
  },
  {
    header: "Expenses",
    codes: [
      "40011 → Other Internet (EST/DTR rights) / TVOD (no EST/DTR rights)",
      "40021 → Other Internet (EST/DTR rights) / TVOD (no EST/DTR rights)",
      "40031 → Video (DVD/Video rights) / TVOD (no DVD/Video rights)",
      "40040 → Theatrical (theatrical rights) / Other Internet (EST/DTR rights) / Video (neither)",
      "40041 → Video",
      "40042 → Video",
      "40051 → Video",
      "40061 → Video",
      "40063 → Video",
      "40064 → Video",
      "40070 → Non-Theatrical",
      "40071 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "40078 → Theatrical",
      "40080 → Theatrical",
      "40086 → Theatrical",
      "40090 → Non-Theatrical",
      "40092 → Theatrical",
      "47000 → Television",
      "48000 → TVOD (TVOD/Cable rights) / Other Internet (no TVOD/Cable rights)",
      "48200 → Other Internet",
      "50101 → Theatrical",
      "50102 → Theatrical",
      "50103 → Theatrical",
      "50104 → Theatrical",
      "50105 → Theatrical",
      "50110 → Video",
      "50111 → Video",
      "50112 → Video",
      "50200 → Club",
      "50250 → Club (club films) / SVOD (non-club films)",
      "50260 → Club (club films) / SVOD (non-club films)",
      "50300 → Non-Theatrical",
      "50320 → Other Internet",
      "50350 → TVOD (TVOD/Cable rights) / Other Internet (no TVOD/Cable rights)",
      "50360 → Other Internet",
      "50400 → Ancillary",
      "50500 → TVOD (TVOD/Cable rights) / Other Internet (no TVOD/Cable rights)",
      "60100 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "60200 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "60300 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "60400 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "61100 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "61110 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "61120 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "61140 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "61150 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "61160 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63103 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63104 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63105 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63106 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63107 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63110 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63111 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63112 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63114 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63116 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63118 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63119 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "63120 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "64100 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "64101 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "64103 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "64104 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "65101 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "67160 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69100 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69101 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69102 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69109 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69110 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69111 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69112 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
      "69113 → Theatrical (theatrical rights) / TVOD (no theatrical rights)",
    ],
  },
];

export default function GlCodes() {
  return (
    <section className="codes">
      {SECTIONS.map(({ header, codes }) => (
        <React.Fragment key={header}>
          <h1>{header}</h1>
          <div>
            {codes.map((code) => (
              <p key={code}>{code}</p>
            ))}
          </div>
        </React.Fragment>
      ))}
    </section>
  );
}
