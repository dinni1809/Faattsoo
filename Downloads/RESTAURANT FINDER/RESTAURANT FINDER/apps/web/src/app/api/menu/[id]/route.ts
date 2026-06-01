import { NextResponse } from 'next/server';

import { MenuModel, connectDB } from '@faattsoo/data-access';

import {
  menuUpdateSchema,
  objectIdSchema,
  parseJson,
  validationError,
} from '../../../../lib/admin-validation';
import { withAdmin } from '../../../../lib/middleware';

type MenuParams = {
  id: string;
};

export const PUT = withAdmin<MenuParams>(async (request, context) => {
  const params = await context.params;
  const parsedId = objectIdSchema.safeParse(params?.id);

  if (!parsedId.success) {
    return NextResponse.json(validationError(parsedId.error), { status: 400 });
  }

  const parsedBody = menuUpdateSchema.safeParse(await parseJson(request));

  if (!parsedBody.success) {
    return NextResponse.json(validationError(parsedBody.error), { status: 400 });
  }

  await connectDB();
  const menuItem = await MenuModel.findByIdAndUpdate(parsedId.data, parsedBody.data, {
    new: true,
    runValidators: true,
  });

  if (!menuItem) {
    return NextResponse.json({ error: 'Menu item not found' }, { status: 404 });
  }

  return NextResponse.json({ data: menuItem });
});

export const DELETE = withAdmin<MenuParams>(async (_request, context) => {
  const params = await context.params;
  const parsedId = objectIdSchema.safeParse(params?.id);

  if (!parsedId.success) {
    return NextResponse.json(validationError(parsedId.error), { status: 400 });
  }

  await connectDB();
  const menuItem = await MenuModel.findByIdAndDelete(parsedId.data);

  if (!menuItem) {
    return NextResponse.json({ error: 'Menu item not found' }, { status: 404 });
  }

  return NextResponse.json({ message: 'Menu item deleted' });
});
