# Prediction System Enhancements - Complete Guide

## Overview

This document outlines all the enhancements made to the Faattsoo prediction system for accurate footfall forecasting based on events, holidays, and historical data.

## Key Features Implemented

### 1. **Enhanced Data Schema**

- **Updated DailyStats Model** to include:
  - `event_type`: Concert, Festival, Sports, Other, or None
  - `day_of_week`: Numeric day representation (0-6)
  - These fields enable more granular event-based predictions

### 2. **Event-Based Filtering & Search API**

- **New Endpoint**: `GET /api/filters/events`
- **Features**:
  - Filter by event type (Concert, Festival, Sports, etc.)
  - Filter by holiday status
  - Configurable date range (7 days, 30 days, all time)
  - Returns event statistics (average customers, revenue, peak values)

### 3. **Enhanced Daily Stats Form**

- **Event Type Selection**: Choose specific event types when "Nearby event" is checked
- **Real-time Description Box**: Shows event details based on selection
- **Responsive UI**: Event description updates instantly as user selects different types

### 4. **Advanced Prediction Engine**

- **Improved Accuracy**: Uses multiple factors:
  - Previous day customer count
  - Same day from last week baseline
  - Average for similar event types
  - Holiday and event status
  - Day of week patterns
- **Confidence Score**: Provides prediction reliability percentage (70-95%)
- **Accepts Event Parameters**: Can predict based on specific event/holiday conditions

### 5. **Interactive Prediction Block Component**

- **Event Selection UI**: Visual icons for each event type (🎵 Concert, 🎪 Festival, ⚽ Sports, etc.)
- **Holiday Toggle**: Easily mark days as holidays
- **Live Prediction Stats**:
  - Predicted customer count
  - Peak time prediction
  - Confidence percentage
  - Trend analysis (High/Moderate)
- **Advanced Information Panel**: Shows detailed prediction features and reasoning

### 6. **Comprehensive Prediction Dashboard**

- **Multi-filter Interface**:
  - Event type selection buttons
  - Holiday filter toggle
  - Date range selector (7/30 days, all time)
- **Real-time Statistics**:
  - Total days analyzed
  - Average customers and revenue
  - Peak and minimum values
- **Visual Charts**:
  - Bar charts for customer/revenue trends
  - Time series visualization showing patterns
  - Event type comparison chart
- **Detailed Data Table**: Full event history with filtering
- **Key Insights**: Automated analysis showing:
  - Average metrics by event type
  - Best performing days
  - Most popular event types
  - Holiday impacts

### 7. **Visualization Components**

Created three powerful chart components:

#### PredictionChart

- Horizontal bar charts with event type labels
- Shows individual data points with trend visualization
- Includes average and statistics

#### TimeSeriesChart

- SVG-based line chart with gradient fills
- Displays trends over time periods
- Shows high, average, and low values
- Interactive data point inspection

#### EventComparisonChart

- Compares metrics across event types
- Uses gradient bars for easy comparison
- Shows relative performance

## API Endpoints

### Daily Stats Management

```
POST /api/daily-stats
Body: {
  customers: number,
  revenue: number,
  event_nearby: boolean,
  event_type: 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None',
  holiday: boolean
}
```

### Prediction Generation

```
POST /api/predict
Body: {
  event_type?: 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None',
  holiday?: boolean
}
Response: {
  predicted_customers: number,
  tomorrow_customers: number,
  peak_time: string,
  confidence: number (0-1),
  features: object
}
```

### Event Filtering

```
GET /api/filters/events?event_type=Concert&holiday=false&limit=30
Response: {
  data: EventData[],
  stats: {
    total_days: number,
    avg_customers: number,
    avg_revenue: number,
    max_customers: number,
    min_customers: number
  }
}
```

## Component Structure

### Client Components

- `PredictionBlock`: Main prediction interface with event selection
- `PredictionDashboard`: Full analytics dashboard for operators
- `PredictionChart`: Bar chart visualizations
- `TimeSeriesChart`: Line chart with trends
- `EventComparisonChart`: Event type comparison

### Updated Components

- `DailyStatsForm`: Now includes event type selection
- `AdminPanel`: Added "Predictions" tab for dashboard access

### Hooks

- `usePrediction`: Enhanced to accept event type and holiday parameters

## Usage Guide for Operators

### Recording Daily Statistics

1. Navigate to **Dashboard** page
2. Fill in customer count and revenue
3. Check "Nearby event" if applicable
4. Select event type from dropdown
5. Mark as holiday if necessary
6. Submit stats

### Viewing Predictions

1. Go to **Admin Panel**
2. Click **Predictions** tab
3. Use event type buttons to filter
4. Toggle holiday filter as needed
5. Select date range
6. View charts and insights

### Interpreting Results

- **Confidence Score**: 70%+ is reliable for planning
- **Peak Time**: Best hours to prepare staff
- **Average Metrics**: Use for stock and staffing estimates
- **Trends**: Identify patterns for marketing opportunities

## Technical Implementation Details

### Schema Updates

```typescript
type DailyStatsDocument = {
  restaurant_id: ObjectId;
  date: Date;
  customers: number;
  revenue: number;
  event_nearby: boolean;
  holiday: boolean;
  event_type?: 'Concert' | 'Festival' | 'Sports' | 'Other' | 'None';
  day_of_week?: number;
};
```

### Database Indexes

- `{ restaurant_id: 1, event_type: 1 }` - Event type queries
- `{ restaurant_id: 1, holiday: 1 }` - Holiday filtering

### Prediction Algorithm

The enhanced prediction uses a weighted approach:

1. Base: Previous day + same day last week average
2. Similar events: Average from past similar event types
3. Holiday adjustment: Holiday pattern recognition
4. Confidence: Increases with more historical data (max 95%)

## Performance Optimization

- Charts render efficiently with SVG
- Event filtering uses indexed database queries
- Pagination supports up to 100 records per query
- Real-time calculations with instant UI updates

## Future Enhancements

- Weather integration for more accurate predictions
- Competitor activity monitoring
- Social media event tracking
- Advanced ML model integration
- Predictive inventory management
- Staff scheduling recommendations

## Files Modified/Created

### New Files

- `apps/web/src/components/prediction-dashboard.tsx`
- `apps/web/src/components/prediction-chart.tsx`
- `apps/web/src/app/api/filters/events/route.ts`

### Modified Files

- `packages/data-access/src/index.ts` - Schema updates
- `apps/web/src/app/api/daily-stats/route.ts` - Event type handling
- `apps/web/src/app/api/predict/route.ts` - Enhanced predictions
- `apps/web/src/components/daily-stats-form.tsx` - Event type form
- `apps/web/src/components/prediction-block.tsx` - Enhanced UI
- `apps/web/src/components/admin-panel.tsx` - Dashboard integration
- `apps/web/src/hooks/use-prediction.ts` - Enhanced hook

## Support & Troubleshooting

### Common Issues

1. **No predictions available**: Ensure at least 14 days of historical data exists
2. **Low confidence scores**: Add more historical data with event annotations
3. **Charts not rendering**: Check browser console for errors

### Database Migration

If updating existing installations:

```bash
db.dailyStats.updateMany({}, {
  $set: {
    event_type: 'None',
    day_of_week: 0
  }
})
db.dailyStats.createIndex({ restaurant_id: 1, event_type: 1 })
db.dailyStats.createIndex({ restaurant_id: 1, holiday: 1 })
```

---

**Version**: 1.0  
**Last Updated**: 2026-04-27  
**Compatibility**: Faattsoo ML Service v1.0+
