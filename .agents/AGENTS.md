# Sataban Reporter

## What This is
An automation to report and summary shop and caffe financial.

**CONTEXT.md** (top level)

---

## Folder Structure

```
sataban-reporter/
├── .agents/                         # AI agent instructions and skills
│   └── skills/
│       ├── playwright-cli/           # Playwright CLI skill
│       │   └── references/           # Supporting documentation
│       └── unslop/                   # Writing and code quality skill
│           ├── agents/               # Agent configurations
│           ├── references/           # Reference materials
│           │   └── refs/             # Detailed reference files
│           └── scripts/              # Skill helper scripts
│
└── automation/                      # Main automation application
    ├── src/                          # Application source code
    │   ├── config/                   # Application configuration
    │   ├── excel/                    # XLSX reading and data processing
    │   ├── services/                 # Coordinate application workflows
    │   ├── sheets/                   # Google Sheets integration
    │   │   └── handlers/             # Sheet-specific operations
    │   ├── utils/                    # Shared utility functions
    │   └── website/                  # Website-specific automation
    │       ├── 24-pos/               # 24-POS automation modules
    │       └── gpos/                 # GPOS automation modules
    ├── temp/                         # Temporary downloaded XLSX files
    └── tests/                        # Automated tests
```

---

## Nevigation

| Want to...                        | Go here                   |
|-----------------------------------|---------------------------|
| **Build and Update a program**    | `automation/CONTEXT.md`   |

---