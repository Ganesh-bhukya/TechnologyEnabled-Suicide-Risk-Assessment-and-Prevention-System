import './MetricCard.css';

function MetricCard({ title, current, baseline, unit, description }) {
    const hasBaseline = baseline !== null && baseline !== undefined;
    const deviation = hasBaseline && baseline !== 0
        ? ((current - baseline) / baseline) * 100
        : 0;

    const isPositiveChange = deviation > 0;
    const isSignificantChange = Math.abs(deviation) > 20;

    return (
        <div className="metric-card">
            <div className="metric-header">
                <h3>{title}</h3>
                <p className="metric-description">{description}</p>
            </div>

            <div className="metric-value">
                <span className="current-value">
                    {current !== null && current !== undefined ? current : '—'}
                </span>
                <span className="unit">{unit}</span>
            </div>

            {hasBaseline && (
                <div className="metric-comparison">
                    <div className="baseline-info">
                        <span className="baseline-label">Baseline:</span>
                        <span className="baseline-value">{baseline} {unit}</span>
                    </div>

                    {isSignificantChange && (
                        <div className={`deviation ${isPositiveChange ? 'positive' : 'negative'}`}>
                            {isPositiveChange ? '↑' : '↓'} {Math.abs(deviation).toFixed(0)}%
                        </div>
                    )}
                </div>
            )}

            {!hasBaseline && (
                <div className="metric-comparison">
                    <span className="learning-baseline">Learning baseline...</span>
                </div>
            )}
        </div>
    );
}

export default MetricCard;
