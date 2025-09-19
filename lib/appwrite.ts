import {
  CreateUserParams,
  GetMenuParams,
  MenuItem,
  SignInParams,
} from "@/type";
import {
  Account,
  Avatars,
  Client,
  Databases,
  ID,
  Query,
  Storage,
  TablesDB,
} from "react-native-appwrite";

export const CONFIG = {
  endpoint: process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!,
  projectId: process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!,
  databaseId: process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!,
  bucketId: process.env.EXPO_PUBLIC_APPWRITE_BUCKET_ID!,
  userTableId: process.env.EXPO_PUBLIC_APPWRITE_USER_TABLE_ID!,
  categoriesTableId: process.env.EXPO_PUBLIC_APPWRITE_CATEGORIES_TABLE_ID!,
  menuTableId: process.env.EXPO_PUBLIC_APPWRITE_MENU_TABLE_ID!,
  customizationsTableId:
    process.env.EXPO_PUBLIC_APPWRITE_CUSTOMIZATIONS_TABLE_ID!,
  menuCustomizationsTableId:
    process.env.EXPO_PUBLIC_APPWRITE_MENU_CUSTOMIZATIONS_TABLE_ID!,
  addressesTableId: process.env.EXPO_PUBLIC_APPWRITE_ADDRESSES_TABLE_ID!,
};

export const client = new Client()
  .setEndpoint(CONFIG.endpoint)
  .setProject(CONFIG.projectId);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export const tables = new TablesDB(client);
export const avatar = new Avatars(client);

export async function createUser({ email, password, name }: CreateUserParams) {
  try {
    const newAccount = await account.create({
      userId: ID.unique(),
      email,
      password,
      name,
    });
    if (!newAccount) {
      throw new Error("Failed to create user account");
    }

    await signIn({ email, password });

    const avatarUrl = avatar.getInitialsURL(name);

    const newUser = await tables.createRow({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.userTableId,
      rowId: ID.unique(),
      data: {
        accountId: newAccount.$id,
        email,
        name,
        avatar: avatarUrl,
      },
    });

    return newUser;
  } catch (error) {
    throw new Error(`Sorry, Failed to create user account: ${error}`);
  }
}

export async function signIn({ email, password }: SignInParams) {
  try {
    const session = await account.createEmailPasswordSession({
      email,
      password,
    });
    if (!session) {
      throw new Error("Failed to sign in");
    }
  } catch (error) {
    throw new Error(`Sorry, Failed to sign in: ${error}`);
  }
}

export async function getCurrentUser(): Promise<any> {
  try {
    const currAccount = await account.get();
    if (!currAccount) {
      throw new Error("Failed to get current account");
    }

    const user = await tables.listRows({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.userTableId,
      queries: [Query.equal("accountId", currAccount.$id)],
    });
    if (!user) {
      throw new Error("Failed to get current user");
    }

    let userAvatar: string = user.rows[0].avatar;

    if (currAccount.prefs?.avatarFileId) {
      try {
        await storage.getFile({
          bucketId: CONFIG.bucketId!,
          fileId: currAccount.prefs.avatarFileId,
        });

        userAvatar = storage
          .getFileViewURL(CONFIG.bucketId!, currAccount.prefs.avatarFileId)
          .toString();
      } catch {
        await account.updatePrefs({
          prefs: { avatarFileId: null },
        });
      }
    }

    return { ...user.rows[0], avatar: userAvatar };
  } catch (error) {
    throw new Error(`Sorry, Failed to get current user: ${error}`);
  }
}

export async function updateUserFullName(userId: string, fullName: string) {
  try {
    const updatedUser = await tables.updateRow({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.userTableId,
      rowId: userId,
      data: {
        name: fullName,
      },
    });
    return updatedUser;
  } catch (error) {
    throw new Error(`Sorry, Failed to update user: ${error}`);
  }
}

export async function logout() {
  try {
    await account.deleteSession({ sessionId: "current" });
  } catch (error) {
    throw new Error(`Sorry, Failed to sign out: ${error}`);
  }
}

export async function getMenu({ category, query }: GetMenuParams) {
  const queries: string[] = [];

  if (category) queries.push(Query.equal("categories", category));
  if (query)
    queries.push(
      Query.or([
        Query.search("name", query),
        Query.search("description", query),
      ])
    );

  try {
    const menu = await tables.listRows({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.menuTableId,
      queries,
    });
    if (!menu) {
      throw new Error("Failed to get menu");
    }
    return menu.rows;
  } catch (error) {
    throw new Error(`Sorry, Failed to get menu: ${error}`);
  }
}

export async function getMenuItem(id: string) {
  try {
    const menuItem = await tables.getRow({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.menuTableId,
      rowId: id,
    });
    if (!menuItem) {
      throw new Error("Failed to get menu item");
    }

    try {
      const categoryItem = await tables.getRow({
        databaseId: CONFIG.databaseId,
        tableId: CONFIG.categoriesTableId,
        rowId: menuItem.categories,
      });
      if (!categoryItem) {
        throw new Error("Failed to get category item");
      }

      try {
        const menuCustomizations = await tables.listRows({
          databaseId: CONFIG.databaseId,
          tableId: CONFIG.menuCustomizationsTableId,
          queries: [Query.equal("menu", id)],
        });
        if (!menuCustomizations) {
          throw new Error("Failed to get menu customizations");
        }

        const customizationIds = menuCustomizations.rows.map(
          (r) => r.customizations
        );

        const itemCustomizations = [];
        for (const customizationId of customizationIds) {
          try {
            const customization = await tables.getRow({
              databaseId: CONFIG.databaseId,
              tableId: CONFIG.customizationsTableId,
              rowId: customizationId,
            });
            if (!customization) {
              throw new Error("Failed to get customization");
            }
            itemCustomizations.push(customization);
          } catch (error) {
            console.error("error:", error);
          }
        }

        return {
          ...(menuItem as unknown as MenuItem),
          category: categoryItem,
          customizations: itemCustomizations,
        };
      } catch (error) {
        throw new Error(`Sorry, Failed to get menu customizations: ${error}`);
      }
    } catch (error) {
      throw new Error(`Sorry, Failed to get category item: ${error}`);
    }
  } catch (error) {
    throw new Error(`Sorry, Failed to get menu item: ${error}`);
  }
}

export async function getCategories() {
  try {
    const categories = await tables.listRows({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.categoriesTableId,
    });
    if (!categories) {
      throw new Error("Failed to get categories");
    }
    return categories.rows;
  } catch (error) {
    throw new Error(`Sorry, Failed to get categories: ${error}`);
  }
}

export async function getCategoryItem(id: string) {
  try {
    const categoryItem = await tables.getRow({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.categoriesTableId,
      rowId: id,
    });
    if (!categoryItem) {
      throw new Error("Failed to get category item");
    }
    return categoryItem;
  } catch (error) {
    throw new Error(`Sorry, Failed to get category item: ${error}`);
  }
}

export async function saveAddressToAppwrite(
  userId: string,
  address: {
    latitude: number;
    longitude: number;
    address: string;
    addressLabel?: string;
  }
) {
  try {
    const row = await tables.createRow({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.addressesTableId,
      rowId: ID.unique(),
      data: {
        userId,
        lat: address.latitude,
        long: address.longitude,
        address: address.address ?? "",
        addressLabel: address.addressLabel ?? "",
      },
    });

    return row;
  } catch (err) {
    console.error("saveAddressToAppwrite error", err);
    throw err;
  }
}

export async function getUserAddresses(userId: string) {
  const list = await tables.listRows({
    databaseId: CONFIG.databaseId,
    tableId: CONFIG.addressesTableId,
    queries: [Query.equal("userId", userId)],
  });

  return list.rows || [];
}

export async function deleteAddress(addressId: string) {
  try {
    await tables.deleteRow({
      databaseId: CONFIG.databaseId,
      tableId: CONFIG.addressesTableId,
      rowId: addressId,
    });
  } catch (err) {
    console.error("deleteAddress error", err);
    throw err;
  }
}
