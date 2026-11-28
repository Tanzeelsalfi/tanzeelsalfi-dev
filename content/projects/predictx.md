# PredictX

PredictX is a browser-based Python code analysis tool that pairs Gemini API code suggestions with a machine-learning defect predictor trained on software engineering metrics.

---

## Defect Prediction Engine

At the core is an XGBoost classifier trained on the NASA software defect benchmark datasets **CM1** and **KC1** ([PMC5050670](https://pmc.ncbi.nlm.nih.gov/articles/PMC5050670/)), which label modules as defective or non-defective using static code features:

* Halstead complexity metrics (volume, difficulty, effort)
* McCabe cyclomatic complexity
* Operator and operand counts
* Branch count and control-flow complexity
* Lines of code (LOC) and module-level metrics

---

## Implemented Features

* Context-aware code completion and refactoring suggestions via the Gemini API
* Static Python AST / metric extraction in the pipeline
* Defect risk prediction using the trained XGBoost model
* Module-level maintainability and complexity breakdowns inside the browser workspace

---

## Tech Stack

* **Backend & ML:** Python, XGBoost, Scikit-learn, static metric extraction
* **AI Integration:** Gemini API
* **Frontend:** Browser-based editor interface
