import { NextResponse } from 'next/server';
import { connectDB, getLocalFilterOptions, MenuModel, RestaurantModel } from '@faattsoo/data-access';

export async function GET() {
  try {
    await connectDB();

    // Get unique areas, cuisines from restaurants
    const rawAreas = await RestaurantModel.distinct('area');
    if (rawAreas.length === 0) {
      return NextResponse.json(getLocalFilterOptions());
    }

    const areas = [...new Set(rawAreas.flatMap(a => a.split(',').map((s: string) => s.trim())))];

    const rawCuisines = await RestaurantModel.distinct('cuisine');
    const cuisines = [...new Set(rawCuisines.flatMap(c => c.split(',').map((s: string) => s.trim())))];

    // Get unique menu item names from menu
    const menuItems = await MenuModel.distinct('name');
    // Get unique spice levels from menu
    const spiceLevels = await MenuModel.distinct('spice_level');

    // Predefined price ranges for dynamic calculation
    const priceRanges = ['0-200', '200-400', '400-600', '600-800', '800+'];

    // Sort alphabetically
    areas.sort((a, b) => a.localeCompare(b));
    cuisines.sort((a, b) => a.localeCompare(b));
    menuItems.sort((a, b) => a.localeCompare(b));
    spiceLevels.sort();

    return NextResponse.json({
      areas,
      cuisines,
      priceRanges,
      menuItems,
      spiceLevels,
    });
  } catch (error) {
    return NextResponse.json(getLocalFilterOptions());
  }
}
