<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\Topping;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        $products = Product::with(['category', 'variants'])
            ->orderByDesc('created_at')
            ->paginate(15);

        return Inertia::render('Admin/Products/Index', [
            'products' => $products,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Products/Create', [
            'categories' => Category::where('slug', '!=', 'semua')->get(['id', 'name']),
            'toppings' => Topping::where('is_available', true)->get(['id', 'name', 'price']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'base_price' => ['required', 'integer', 'min:0'],
            'category_id' => ['required', 'exists:categories,id'],
            'is_available' => ['boolean'],
            'is_featured' => ['boolean'],
            'badge' => ['nullable', 'string', 'max:50'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'variants' => ['nullable', 'array'],
            'variants.*.size' => ['required', 'string'],
            'variants.*.label' => ['required', 'string'],
            'variants.*.additional_price' => ['required', 'integer', 'min:0'],
            'topping_ids' => ['nullable', 'array'],
            'topping_ids.*' => ['exists:toppings,id'],
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('products', 'public');
        }

        $product = Product::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'description' => $validated['description'] ?? null,
            'base_price' => $validated['base_price'],
            'category_id' => $validated['category_id'],
            'is_available' => $validated['is_available'] ?? true,
            'is_featured' => $validated['is_featured'] ?? false,
            'badge' => $validated['badge'] ?? null,
            'image_path' => $imagePath,
        ]);

        if (! empty($validated['variants'])) {
            foreach ($validated['variants'] as $variant) {
                ProductVariant::create([
                    'product_id' => $product->id,
                    'size' => $variant['size'],
                    'label' => $variant['label'],
                    'additional_price' => $variant['additional_price'],
                ]);
            }
        }

        if (! empty($validated['topping_ids'])) {
            $product->toppings()->sync($validated['topping_ids']);
        }

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk berhasil ditambahkan.');
    }

    public function edit(Product $product): Response
    {
        $product->load(['category', 'variants', 'toppings']);

        return Inertia::render('Admin/Products/Edit', [
            'product' => $product,
            'categories' => Category::where('slug', '!=', 'semua')->get(['id', 'name']),
            'toppings' => Topping::where('is_available', true)->get(['id', 'name', 'price']),
        ]);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'base_price' => ['required', 'integer', 'min:0'],
            'category_id' => ['required', 'exists:categories,id'],
            'is_available' => ['boolean'],
            'is_featured' => ['boolean'],
            'badge' => ['nullable', 'string', 'max:50'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'variants' => ['nullable', 'array'],
            'variants.*.id' => ['nullable', 'exists:product_variants,id'],
            'variants.*.size' => ['required', 'string'],
            'variants.*.label' => ['required', 'string'],
            'variants.*.additional_price' => ['required', 'integer', 'min:0'],
            'topping_ids' => ['nullable', 'array'],
            'topping_ids.*' => ['exists:toppings,id'],
        ]);

        if ($request->hasFile('image')) {
            if ($product->image_path) {
                Storage::disk('public')->delete($product->image_path);
            }
            $validated['image_path'] = $request->file('image')->store('products', 'public');
        }

        $product->update([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']),
            'description' => $validated['description'] ?? null,
            'base_price' => $validated['base_price'],
            'category_id' => $validated['category_id'],
            'is_available' => $validated['is_available'] ?? true,
            'is_featured' => $validated['is_featured'] ?? false,
            'badge' => $validated['badge'] ?? null,
            'image_path' => $validated['image_path'] ?? $product->image_path,
        ]);

        /** @var array<int, array{id?: int|null, size: string, label: string, additional_price: int}> $variants */
        $variants = $validated['variants'] ?? [];
        $existingIds = [];

        foreach ($variants as $variantData) {
            if (! empty($variantData['id'])) {
                ProductVariant::where('id', $variantData['id'])->update([
                    'size' => $variantData['size'],
                    'label' => $variantData['label'],
                    'additional_price' => $variantData['additional_price'],
                ]);
                $existingIds[] = $variantData['id'];
            } else {
                $newVariant = ProductVariant::create([
                    'product_id' => $product->id,
                    'size' => $variantData['size'],
                    'label' => $variantData['label'],
                    'additional_price' => $variantData['additional_price'],
                ]);
                $existingIds[] = $newVariant->id;
            }
        }

        $product->variants()->whereNotIn('id', $existingIds)->delete();
        $product->toppings()->sync($validated['topping_ids'] ?? []);

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk berhasil diperbarui.');
    }

    public function destroy(Product $product): RedirectResponse
    {
        if ($product->image_path) {
            Storage::disk('public')->delete($product->image_path);
        }

        $product->delete();

        return redirect()->route('admin.products.index')
            ->with('success', 'Produk berhasil dihapus.');
    }
}
