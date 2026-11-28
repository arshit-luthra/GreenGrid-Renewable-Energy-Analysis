# GreenGrid: India's Renewable Energy Transition & Sustainability Analysis

A two-person MCA Data Science Foundation project exploring State/UT-wise renewable-energy installed capacity across India.

## Project overview

GreenGrid studies the distribution and composition of renewable installed capacity across 36 Indian States and Union Territories. The analysis covers five technology features:

- Solar
- Wind
- Bio-power
- Small hydro
- Large hydro

The dataset snapshot has a reference date of **31 August 2026**. The aggregate `Others` row is excluded from the 36-record State/UT analysis.

## Key findings

- Solar is the dominant source in 24 of the 36 State/UT observations; large hydro is dominant in 12.
- Gujarat (53,834.78 MW) and Rajasthan (50,718.39 MW) have the highest total installed capacity in the analysed snapshot.
- Solar and wind capacity have a positive correlation (r = 0.782).
- The first two principal components explain 77.33% of variance in the five standardised technology features.

These are descriptive findings from this dataset snapshot, not forecasts or causal conclusions. Installed capacity is not the same as electricity generation.

## Methods

- Data inspection, cleaning and feature engineering
- Exploratory data analysis and visualisation
- Descriptive statistics, sampling and probability examples
- Z-score outlier detection, confidence intervals and hypothesis tests
- Correlation analysis
- Standardisation and dimensionality reduction: PCA, MDS and Isomap
- Feature selection and descriptive K-Means clustering

## Tools

Python, Pandas, NumPy, Matplotlib, SciPy and scikit-learn. The analysis is provided as a Jupyter/Colab notebook.

## Repository contents

- `GreenGrid_DSF_Project.ipynb` — main analysis notebook
- `greengrid_india_renewable_capacity_aug2026.csv` — input dataset
- `GreenGrid_Project_Presentation.pptx` — project presentation
- `requirements.txt` — Python dependencies

## Run the project

1. Clone or download this repository.
2. Install the dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Open `GreenGrid_DSF_Project.ipynb` in Jupyter Notebook, JupyterLab or Google Colab.
4. Keep the CSV in the same working directory as the notebook.
5. Run the notebook cells from top to bottom.

In Google Colab, upload the CSV when prompted by the notebook's data-loading instructions, or upload both files to the same Colab session.

## Team

- Armaan Singh Sandhu
- Arshit Luthra

Academic project: Master of Computer Applications, Computer Science and Engineering.

## Data and scope note

The project report identifies the Ministry of New and Renewable Energy (MNRE), Government of India, as the source of the State/UT-wise installed-capacity data. Please verify the source publication and its terms before redistributing the dataset. The snapshot date is 31 August 2026.

This is an educational, exploratory analysis. It does not measure electricity generation, consumption, reliability, affordability, emissions avoided or causal policy impact.

## Future improvements

- Add a reproducible data-source link and update history.
- Add automated data validation and notebook execution checks.
- Build an interactive dashboard for State/UT comparisons.
- Extend the analysis with multiple reporting dates for time-series trends.
